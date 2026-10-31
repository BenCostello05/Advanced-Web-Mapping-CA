

const map = L.map('map').setView([54.5, 15.2], 4);

// Add tile layers
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap contributors'
}).addTo(map);

let markers = {};
let stadiumsData = {}
let proximityLayer;
let searchMode = null;
let radiusCircle = null;
let proximityComplete = false;
let areaPoints = []

console.log('Map Set up');



async function initMap() {
    //showLoading(true);
    try{
        const url = 'api/stadiums';
        const response = await fetch(url);
        if(!response.ok) {
            throw new Error('HTTP ${response.status}: ${response.statusText}');
        }
        const data = await response.json();
        stadiumsData = data.features

        console.log('Adding Markers to Map');
        addMarkersToMap(stadiumsData);

    } catch (error) {
        console.error('Error initializing map: ', error);
    } finally{
        //showLoading(false);
    }
}

function addMarkersToMap(stadiums) {
    Object.values(markers).forEach(marker => map.removeLayer(marker));

    markers = {};

    stadiums.forEach(stadium => {
        const coords = stadium.geometry.coordinates;


        console.log('Adding Markers to Map')
        const marker = L.circleMarker([coords[1],coords[0]], {
            radius: 4,
            fillColor: '#00eaff',
            color: '#057a97',
        }).addTo(map);

        const properties = stadium.properties;
        
        const popupcontent = createPopUpContent(properties);
        marker.bindPopup(popupcontent);

        markers[stadium.id] = marker;

        marker.on('click', () => {
            if(!proximityComplete) runProximitySearch(stadium)
        })

    });

}

function createPopUpContent(stadium) {
    let popup_content = "";
    Object.entries(stadium).forEach(([key,value]) => {
        if(value != null && value != "Unknown" && key != "name")
        {
            popup_content += `<p><strong>${key}:</strong> ${value}</p>`;
        }
    });
    return `
        <div class="popup">
            <h3>${stadium.name}</h3>
            ${popup_content}
        </div>
    `
}

function setupSearchListener() {
    document.getElementById('searchInput').addEventListener('input', function(e) {
        console.log("HERE");
        const query = e.target.value.toLowerCase();
        const resultsDiv = document.getElementById('searchResults');
        if (query.length === 0) {
            resultsDiv.innerHTML = '';
            addMarkersToMap(stadiumsData);
            return;
        }

        const filtered = stadiumsData.filter(stadium => 
            stadium.properties.name.toLowerCase().includes(query)
        );

        if (filtered.length === 0) {
            resultsDiv.innerHTML = '<p style="color: #999;">No Stadiums found</p>';
           
            Object.values(markers).forEach(marker => map.removeLayer(marker));
            markers = {};
        } else {
            addMarkersToMap(filtered);

            resultsDiv.innerHTML = filtered.map(stadium => `
                <div class="results" onclick="goToStadium(${stadium.id})">
                    <strong>${stadium.properties.name}</strong>
                </div>
            `).join('');
        
        }
    });
}

function goToStadium(stadiumId) {
    const stadium = stadiumsData.find(c => c.id === stadiumId);
    if (stadium) {
        map.setView([stadium.properties.latitude, stadium.properties.longitude], 20);
        if (markers[stadiumId]) {
            markers[stadiumId].openPopup();
        }
    }
}

function setupResetListener() {
    document.getElementById('resetBtn').addEventListener('click', resetMap);
}

function resetMap(){
    if(searchMode){
        clearProximityResults();
    }
    else {
        document.getElementById('searchInput').value = '';
        document.getElementById('searchResults').innerHTML = '';
    }
    map.setView([54.5, 15.2], 4);
    addMarkersToMap(stadiumsData);
    map.closePopup();
}

function setupModeSearch() {
    proximityLayer = L.layerGroup().addTo(map);
    const mode_display = document.getElementById('mode-display');
    const info_display = document.getElementById('show-search');
    const search_info = document.getElementById('search-info');
    document.getElementById('radius-search').addEventListener('click', () => {
        if(searchMode != 'radius') {
            mode_display.innerHTML = `
                Mode: Radius Search     
            `;
            document.getElementById("radius-display").innerHTML = `
                <label id="radius-control" for="radius-input">
                    <br>Radius (km)
                <input id="radius-input" type="number" min="1" max="20000" value="100">
                </label>
            `;
            info_display.innerHTML = '';

            search_info.innerHTML = `
                Click a Stadium marker to get stadiums in the selected radius
            `;
            setSearchMode('radius');
        }
    });
    document.getElementById('nearest-search').addEventListener('click', () => {
        if(searchMode != 'nearest') {
            mode_display.innerHTML = `
                Mode: Nearest Search   
            `;
            document.getElementById("radius-display").innerHTML = '';
            info_display.innerHTML = '';

            search_info.innerHTML = `
               Click a Stadium marker to get the 10 nearest stadiums
            `;

            setSearchMode('nearest');
        }
    });

    document.getElementById('explore-search').addEventListener('click', () => {
        if(searchMode){
            mode_display.innerHTML = `
                Mode: Explore
            `;
            document.getElementById("radius-display").innerHTML = '';
            info_display.innerHTML = `
                <input type="text" id="searchInput" class="search-box" placeholder="Search Stadiums..." style="margin: 2px;">
                <div id="searchResults"></div>
            `;
            search_info.innerHTML = `
                Click a Stadium Marker to view it's details
            `;
            setSearchMode(null);
        }
    });

    document.getElementById('area-search').addEventListener('click', () => {
        if(searchMode != 'area') {
            mode_display.innerHTML = `
                Mode: Area Search   
            `;
            document.getElementById("radius-display").innerHTML = '';
            info_display.innerHTML = '';

            search_info.innerHTML = `
               Click 4 points to create an area
            `;

            setSearchMode('area');
        }
    });
}

function setSearchMode(mode) {
    searchMode = mode;
    if(!searchMode){
        setupSearchListener();
    }

    if(searchMode === 'area'){
        map.on('click', mapAreaSearchPoints)
    }
    map.getContainer().style.cursor = searchMode ? 'crosshair' : '';
    clearProximityResults();
    resetMap();
}

async function runProximitySearch(stadium) {
    if (searchMode === null || searchMode === 'area') return;
    console.log("Running proximity mode:", searchMode);
    let radiusKm = 0;
    const lat = stadium.properties.latitude;
    const lng = stadium.properties.longitude;
    const isRadiusSearch = searchMode === 'radius';
    if(isRadiusSearch) {
        radiusKm = Number(document.getElementById('radius-input').value);
    }
    
    const status = document.getElementById('search-info');

    /*
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
        status.textContent = `${city.name} has invalid coordinates in the API response.`;
        return;
    }
    
    if (isRadiusSearch && (!Number.isFinite(radiusKm) || radiusKm <= 0 || radiusKm > 20000)) {
        status.textContent = 'Enter a radius greater than 0 and no more than 20000 km.';
        return;
    }
    */
    

    status.textContent = 'Searching…';
    clearProximityResults(map);
    try {
        let url = "/api/stadiums/";
        if(isRadiusSearch) {
            url += `radius/?lat=${lat}&lng=${lng}&distance=${radiusKm}`;
        }
        else {
            url += `nearest/?lat=${lat}&lng=${lng}`;
        }
        const response = await fetch(url);
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || `Search failed (${response.status})`);  
        const stadiums = data.stadiums.features;
        const heading = isRadiusSearch
            ? `${data.total_found} stadiums within ${data.radius_km} km of ${stadium.properties.name}`
            : `10 nearest stadiums to ${stadium.properties.name}`;

        status.textContent = '';
        if (isRadiusSearch) {
            showProximityResults(stadiums, heading);
            console.log("Setting radius results");
            map.setView([lat, lng], Math.max(map.getZoom(), 6), { animate: false });
            radiusCircle = L.circle([lat, lng], {
                radius: radiusKm * 1000,
                color: '#195b87',
                fillOpacity: 0.08,
                interactive: false
            }).addTo(map);
            map.fitBounds(radiusCircle.getBounds(), {
                padding: [30, 30],
                animate: false
            });
            map.setView([lat, lng], map.getZoom(), { animate: false });
            addMarkersToMap(stadiums);
            markers[stadium.id].openPopup();
        } else {
            showProximityResults(stadiums.slice(1,11), heading);
            addMarkersToMap(stadiums);
            map.setView([lat, lng], Math.max(map.getZoom(), 8), { animate: false });
            const point_marker = L.circleMarker([stadiums[0].properties.latitude, stadiums[0].properties.longitude], {fillColor: '#5eff00', color: '#319705',}).addTo(proximityLayer);
            point_marker.on('click', () => {
                map.setView([stadiums[0].properties.latitude, stadiums[0].properties.longitude], Math.max(map.getZoom(), 7), { animate: false });
                markers[stadiums[0].id].openPopup();
            });
            stadiums.slice(1,11).forEach((stadium) => 
                {
                    const marker2 = L.marker([stadium.properties.latitude, stadium.properties.longitude]).addTo(proximityLayer);
                    marker2.on('click', () => {
                        map.setView([stadium.properties.latitude, stadium.properties.longitude], Math.max(map.getZoom(), 7), { animate: false });
                        markers[stadium.id].openPopup();
                    });
                }
            );
        }
        proximityComplete = true;
    } catch (error) {
        status.textContent = error.message;
    }
}

async function runAreaSearch(){
    if(searchMode !== 'area') return;
     console.log("Running area search:");

    const status = document.getElementById('search-info');


    status.textContent = 'Searching…';
    //clearProximityResults(map);
    try {

        let url = `/api/stadiums/within_bounds/?points=${encodeURIComponent(JSON.stringify(areaPoints))}`;
        const response = await fetch(url);
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || `Search failed (${response.status})`);  
        

        console.log(data);
        /*
        const stadiums = data.stadiums.features;
        const heading = isRadiusSearch
            ? `${data.total_found} stadiums within ${data.radius_km} km of ${stadium.properties.name}`
            : `10 nearest stadiums to ${stadium.properties.name}`;

        status.textContent = '';
        */
    } catch (error) {
        status.textContent = error.message;
    }

}

function mapAreaSearchPoints(event){
    areaPoints.push([event.latlng.lat, event.latlng.lng]);
    //const marker = L.circleMarker([event.latlng.lat, event.latlng.lng])
    if(areaPoints.length === 4){
        map.off('click',mapAreaSearchPoints);
        runAreaSearch();
    }
}



function showProximityResults(stadiums, heading) {
    console.log("Displaying results");
    const results = document.getElementById('show-proximity');
    results.replaceChildren();
    const title = document.createElement('strong');
    title.textContent = heading;
    results.append(title);
    const list = document.createElement('ol');
    stadiums.forEach((stadium) => {
        const item = document.createElement('li');
        item.textContent = `${stadium.properties.name} — ${stadium.distance_km} km`;
        item.onclick = function() 
            {
                map.setView([stadium.properties.latitude, stadium.properties.longitude], Math.max(map.getZoom(), 7), { animate: false });
                markers[stadium.id].openPopup();
            };
        list.append(item);
    });
    results.append(list);
    
}

function clearProximityResults() {
    if (radiusCircle) map.removeLayer(radiusCircle);
    radiusCircle = null;
    proximityLayer?.clearLayers();
    proximityComplete = false;
    document.getElementById('show-proximity').replaceChildren();
}

document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM loaded, initializing map...');
    initMap();
    console.log('Setting up Search Box');
    setupSearchListener();
    setupResetListener();
    setupModeSearch();
});
