

const map = L.map('map').setView([54.5, 15.2], 4);


L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap contributors'
}).addTo(map);

let markers = {};
let stadiumsData = {}
let proximityLayer;
let searchMode = null;
let radiusCircle = null;
let proximityComplete = false;
let areaPoints = [];
let areaPolygon = null;
let cityCount = 0;
let distancePoints = [];
let distanceLayer;
let distanceLine = null;
let distanceComplete = false;

console.log('Map Set up');

const togglePanel = document.getElementById('toggleMenu');
const searchPanel = document.getElementById('search-panel');

togglePanel.addEventListener("click", () => {
    if(searchPanel.style.display === "none") {
        searchPanel.style.display = "block";
    }
    else {
        searchPanel.style.display = "none";
    }
})



async function initMap() {
    showLoading(true);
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
        showLoading(false);
    }
}

function addMarkersToMap(stadiums) {
    Object.values(markers).forEach(marker => map.removeLayer(marker));

    markers = {};
    cityCount = stadiums.length;
    document.getElementById('stadiumCount').textContent = cityCount;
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

        marker.on('click', (event) => {
            if(!proximityComplete) runProximitySearch(stadium)
            if(!distanceComplete && searchMode === 'distance') {
                marker.closePopup();
                mapDistancePoints(event);
            }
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
        clearResults();
    }
    else {
        document.getElementById('searchInput').value = '';
        document.getElementById('searchResults').innerHTML = '';
    }
    map.setView([54.5, 15.2], 4);
    if(searchMode === 'country'){
        document.getElementById('country-filter').selectedIndex = 0;
    }

    const countryMenu = document.getElementById("country-selector");
    if(searchMode !== 'country' && countryMenu.style.display === "block") {
        countryMenu.style.display = "none";
    }
    setInfoText();
    addMarkersToMap(stadiumsData);
    map.closePopup();
}

function setupModeSearch() {
    proximityLayer = L.layerGroup().addTo(map);
    areaLayer = L.layerGroup().addTo(map);
    distanceLayer = L.layerGroup().addTo(map);
    const mode_display = document.getElementById('mode-display');
    const info_display = document.getElementById('show-search');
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

            setSearchMode('area');
        }
    });

    document.getElementById('distance-search').addEventListener('click', () => {
        if(searchMode != 'distance') {
            mode_display.innerHTML = `
                Mode: Distance 
            `;
            document.getElementById("radius-display").innerHTML = '';
            info_display.innerHTML = '';

            setSearchMode('distance');
        }
    });

    document.getElementById('country-search').addEventListener('click', () => {
        if(searchMode != 'distance') {
            mode_display.innerHTML = `
                Mode: Country Filter
            `;
            document.getElementById("radius-display").innerHTML = '';
            info_display.innerHTML = '';
            
            const countryMenu = document.getElementById("country-selector");
            if(countryMenu.style.display === "none") {
                    countryMenu.style.display = "block";
            }

            setSearchMode('country');
        }
    });


}

function setSearchMode(mode) {
    searchMode = mode;
    console.log("Mode set", searchMode);
    map.off('click', mapAreaSearchPoints);
    if(!searchMode){
        setupSearchListener();
    }

    if(searchMode === 'area'){
        map.on('click', mapAreaSearchPoints);
    }

    map.getContainer().style.cursor = searchMode ? 'crosshair' : '';

    if(searchMode === 'country') {
        runSetCountryMenu();
        map.getContainer().style.cursor = '';
    }
    setInfoText();
    clearResults();
    resetMap();
}

function setInfoText(){
    const search_info = document.getElementById('search-info');
    switch (searchMode) {
        case 'radius':
            search_info.innerHTML = `
                Click a Stadium marker to get stadiums in the selected radius
            `;
            return;

        case 'nearest':
            search_info.innerHTML = `
                Click a Stadium marker to get the 10 nearest stadiums
            `;
            return;

        case 'area':
            search_info.innerHTML = `
                Click 4 points to create an area
            `;
            return;
        
        case 'distance':
            search_info.innerHTML = `
                Click 2 markers to get the distance between them in KM
            `;
            return;
        case 'country':
            search_info.innerHTML = `
                Select a country to filter by country
            `;
            return;
        default:
            search_info.innerHTML = `
                Click a Stadium Marker to view it's details
            `;
            return;
            
    }
}

async function runProximitySearch(stadium) {
    if (searchMode === null || searchMode === 'area' || searchMode === 'distance' || searchMode === 'country') return;
    console.log("Running proximity mode:", searchMode);
    let radiusKm = 0;
    const lat = stadium.properties.latitude;
    const lng = stadium.properties.longitude;
    const isRadiusSearch = searchMode === 'radius';
    if(isRadiusSearch) {
        radiusKm = Number(document.getElementById('radius-input').value);
    }
    
    const status = document.getElementById('search-info');

    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
        status.textContent = `${stadium.properties.name} has invalid coordinates in the API response.`;
        return;
    }
    
    if (isRadiusSearch && (!Number.isFinite(radiusKm) || radiusKm <= 0 || radiusKm > 20000)) {
        status.textContent = 'Enter a radius greater than 0 and no more than 20000 km.';
        return;
    }
    

    status.textContent = 'Searching…';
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
            ? `${data.total_found - 1} stadiums within ${data.radius_km} km of ${stadium.properties.name}`
            : `10 nearest stadiums to ${stadium.properties.name}`;
        
        const point_marker = L.circleMarker([lat, lng], {fillColor: '#5eff00', color: '#319705',}).addTo(proximityLayer);
        point_marker.on('click', () => {
            map.setView([lat, lng], Math.max(map.getZoom(), 7), { animate: false });
            markers[stadium.id].openPopup();
        });
        status.textContent = '';
        if (isRadiusSearch) {
            showResults(stadiums.slice(1,), heading);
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
            showResults(stadiums.slice(1,11), heading);
            addMarkersToMap(stadiums);
            map.setView([lat, lng], Math.max(map.getZoom(), 8), { animate: false });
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

    let invalidPoint = false;
    const status = document.getElementById('search-info');

    areaPoints.forEach((point, index) => {
        if(!Number.isFinite(point[0]) || !Number.isFinite(point[1])) {
            status.textContent = `Point ${index + 1} has invalid coordinates in the API response.`;
            invalidPoint = True
        }
    })

    if(invalidPoint){
        return
    }

    if(areaPoints.length !== 4) {
        status.textContent = `${areaPoints.length} points selected - 4 points required`;
        return;
    }

    status.textContent = 'Searching…';
    try {

        let url = `/api/stadiums/within_bounds/?points=${encodeURIComponent(JSON.stringify(areaPoints))}`;
        let heading;
        const response = await fetch(url);
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || `Search failed (${response.status})`);  

        const stadiums = data.stadiums.features;
        if(stadiums.length === 0) {
            heading = `No Stadiums Found`;
        }
        else {
            heading = `Stadiums found`;
        }    
        status.textContent = '';
        showResults(stadiums,heading);
        addMarkersToMap(stadiums)
        areaPolygon = L.polygon(areaPoints, {
            color: '#228719',
            fillOpacity: 0.08,
            interactive: false
        }).addTo(areaLayer);
        map.fitBounds(areaPolygon.getBounds(), {
                padding: [30, 30],
                animate: false
        });
        
    } catch (error) {
        status.textContent = error.message;
    }

}

async function runDistanceCheck() {
    if(searchMode !== 'distance') return;
    console.log("Finding distance");

    let invalidPoint = false;
    const status = document.getElementById('search-info');

    distancePoints.forEach((point, index) => {
        if(!Number.isFinite(point[0]) || !Number.isFinite(point[1])) {
            status.textContent = `Point ${index + 1} has invalid coordinates in the API response.`;
            invalidPoint = True
        }
    })

    if(invalidPoint){
        return
    }

    if(distancePoints.length !== 2) {
        status.textContent = `${distancePoints.length} points selected - 2 points required`;
        return;
    }

    status.textContent = 'Calculating…';
    try {

        let url = `/api/stadiums/distance/?points=${encodeURIComponent(JSON.stringify(distancePoints))}`;
        const response = await fetch(url);
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || `Search failed (${response.status})`);  

        const distance_km = data.distance_km;
        
        status.textContent = '';
        document.getElementById('show-results').innerHTML = `Distance is ${distance_km}km`

        distanceLine = L.polyline(distancePoints, {
                color: '#ff0000',
                interactive: false
            }).addTo(distanceLayer);
        
        map.fitBounds(distanceLine.getBounds(), {
                padding: [30, 30],
                animate: false
        });

        distanceComplete = true;
        
    } catch (error) {
        status.textContent = error.message;
    }
}

async function runSetCountryMenu() {
    if(searchMode !== 'country') return;
    console.log("Running country filter:");

    const countryMenu = document.getElementById('country-filter');
    const status = document.getElementById('search-info');

    countryMenu.addEventListener('change', function() {
        filterStadiums(this.value);
    })
    let option;
    try {
        let url = `/api/countries/countries_with_stadiums`;
        const response = await fetch(url);
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || `Search failed (${response.status})`);  
        data.forEach( country => {
            option = document.createElement('option');
            option.textContent = country;
            option.value = country;
            countryMenu.append(option);
        })
        
    } catch (error) {
        status.textContent = error.message;
    }

}

async function filterStadiums(country) {
    if(searchMode !== 'country') return;
    console.log("Filtering Stadiums");

    const status = document.getElementById('search-info');

    showLoading(true);
    try {
        let url;
        if(country === 'All')
        {
            url = `/api/stadiums/`
        } else {
            url = `/api/stadiums/?country=${country}`;
        }
        const response = await fetch(url);
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || `Search failed (${response.status})`);  
        console.log(data)
        addMarkersToMap(data.features);
        
    } catch (error) {
        status.textContent = error.message;
    }
    showLoading(false);

}

function mapAreaSearchPoints(event){
    if(searchMode !== 'area') return;
    areaPoints.push([event.latlng.lat, event.latlng.lng]);
    const marker = L.circleMarker([event.latlng.lat, event.latlng.lng], {
        radius: 4,
        fillColor: '#ff2600',
        color: '#972705',
        interactive: false,
    }).addTo(areaLayer);
    if(areaPoints.length === 4){
        map.off('click',mapAreaSearchPoints);
        runAreaSearch();
    }
}

function mapDistancePoints(event){
    if(searchMode !== 'distance') return;
    distancePoints.push([event.latlng.lat, event.latlng.lng]);
    const marker = L.circleMarker([event.latlng.lat, event.latlng.lng], {
        radius: 6,
        fillColor: '#ff2600',
        color: '#972705',
        interactive: false,
    }).addTo(distanceLayer);
    if(distancePoints.length === 2) {
        runDistanceCheck();
    }
}


function showResults(stadiums, heading) {
    console.log("Displaying results");
    let text;
    const results = document.getElementById('show-results');
    results.replaceChildren();
    const title = document.createElement('strong');
    title.textContent = heading;
    results.append(title);
    if(searchMode === 'area'){
        text = (stadium) => `${stadium.properties.name}`;
    }
    else {
        text = (stadium) => `${stadium.properties.name} — ${stadium.distance_km} km`;
    }
    const list = document.createElement('ol');
    stadiums.forEach((stadium) => {
        const item = document.createElement('li');
        item.textContent = text(stadium);
        item.onclick = function() 
            {
                map.setView([stadium.properties.latitude, stadium.properties.longitude], Math.max(map.getZoom(), 7), { animate: false });
                markers[stadium.id].openPopup();
            };
        list.append(item);
    });
    results.append(list);
}

function clearResults() {
    if (radiusCircle) map.removeLayer(radiusCircle);
    areaLayer?.clearLayers();
    distanceLayer?.clearLayers();
    radiusCircle = null;
    distanceLine = null;
    areaPolygon = null;
    proximityLayer?.clearLayers();
    proximityComplete = false;
    distanceComplete = false;
    document.getElementById('show-results').replaceChildren();
    areaPoints = [];
    distancePoints = [];
    if(searchMode === 'area'){
        map.on('click', mapAreaSearchPoints)
    }
}

function showLoading(show) {
    document.getElementById('loading').style.display = show ? 'block' : 'none';
}

document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM loaded, initializing map...');
    initMap();
    console.log('Setting up Search Box');
    setupSearchListener();
    setupResetListener();
    setupModeSearch();
});
