

const map = L.map('map').setView([54.5, 15.2], 4);

// Add tile layers
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap contributors'
}).addTo(map);


async function initMap() {
    //showLoading(true);
    try{

    } catch (error) {
        console.error('Error initializing map: ', error);
    } finally{
        //showLoading(false);
    }
}
