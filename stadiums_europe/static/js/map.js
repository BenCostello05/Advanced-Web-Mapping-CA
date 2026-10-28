

const map = L.map('map').setView([54.5, 15.2], 4);

// Add tile layers
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap contributors'
}).addTo(map);

let markers = {};

console.log('Map Set up');



async function initMap() {
    //showLoading(true);
    try{
        const url = 'api/stadiums';
        const response = await fetch(url);
        if(!response.ok) {
            throw new Error('HTTP ${response.status}: ${response.statusText}');
        }
        const stadiumsData = await response.json();

        console.log('Adding Markers to Map');
        addMarkersToMap(stadiumsData.features);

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
            fillColor: '#ffff00',
            color: '#959705',
        }).addTo(map);
    });

}

// Initialize map on page load
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM loaded, initializing map...');
    initMap();
});
