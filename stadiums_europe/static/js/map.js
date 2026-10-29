

const map = L.map('map').setView([54.5, 15.2], 4);

// Add tile layers
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap contributors'
}).addTo(map);

let markers = {};
let stadiumsData = {}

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

        const properties = stadium.properties
        
        const popupcontent = createPopUpContent(properties);
        marker.bindPopup(popupcontent)

        markers[stadium.id] = marker;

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
    document.getElementById('resetBtn').addEventListener('click', function() {
        map.setView([54.5, 15.2], 4);
        document.getElementById('searchInput').value = '';
        document.getElementById('searchResults').innerHTML = '';
        addMarkersToMap(stadiumsData);
        map.closePopup();
    });
}

// Initialize map on page load
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM loaded, initializing map...');
    initMap();
    console.log('Setting up Search Box');
    setupSearchListener();
    setupResetListener();
});
