# Advanced-Web-Mapping-CA

Application: Stadium Finder
This application is a web mapping application for finding stadiums in Europe. It has 4 different modes the user can use. These 4 modes are explore, nearest search, radius search, area search and distance. 

Features/Modes:
Mode selector: The mode selector is displayed in the top middle of the application. This is where the user can switch between modes and the radius input is also displayed.

Info box: The info box is displayed in the top right of the application. This is where all the information/errors/results during modes will be displayed.

Reset button: In the info box a reset button can be found. This will reset the map in each mode back to it's default state with all the markers and allow the user to search again in whatever mode they have selected.

Stadium Counter: The stadium counter is displayed in the bottom left of the screen. It displays the amount of stadiums that are shown on the map at a time.

Zoom in/out: The map allows the user to display in or out either with the buttons in the top left or by other methods like trackpad gesture.

Popup information: Each stadium marker can be clicked to display their popup information.

Responsive design: The application will display correctly on a phone, laptop, desktop or tablet. When the screen is too small to display all elements at once the info box will shrink into a button which can be clicked to display or remove the info box. 

Explore: This is the default mode when the application is loaded. In this mode the map can be explored and markers can be clicked to see a pop up presenting information of that stadium. Alongside that there is also a search bar where the user can search for any stadium in the database and can then click the search result which will then present it to them on the map. All stadiums are presented with a blue circle. As the user searches only the stadiums found int he search results will display on the map.

Nearest Search: This mode will find the 10 nearest stadiums to a stadium. In this mode the user can select a stadium marker and it will then present the 10 nearest stadiums in the info box alongside presenting them on the map. The info box will present the 10 nearest stadiums with their name and the distance from the stadium selected they are. The closest stadium will be at the start of the list with the furthest at the end. If a stadium is clicked in the info box it will open the popup on the map and move the map to that stadiums location. On the map the stadium that was selected to use for the search is marked with a green ring and stadiums found are marked with a blue marker above them. These markers can all be selected to see the pop up information for that stadium. Only the selected stadium marker and the 10 nearest stadium markers will be displayed.

Radius Search: This mode will find any stadiums within a certain radius of a stadium. In this mode the user can select a stadium marker and it will then present the stadiums found within the radius selected of that stadium on the map and in the info box. When the radius search mode is selected an input box appears in the mode selected to allow the user to input the radius they want to use. The radius is done in kilometres. The radius inputed must be above 0 and below 20000. The info box will present all the stadiums found in the radius with their name and the distance from the stadium selected they are. The closest stadium will be at the start of the list with the furthest at the end. If a stadium is clicked in the info box it will open the popup on the map and move the map to that stadium's location. On the map the stadium that was selected to use for the search is marked with a green ring and stadiums found are marked with a blue circle marker. These markers can all be selected to see the pop up information for that stadium. A blue radius circle will also be created on the map to display what the radius covers. Only the selected stadium marker and the stadium markers found in the radius will be displayed.

Area Search: This mode will find all stadiums within a certain area. In this mode the user can select any four points on the map and it will then find all stadiums within that area. When the user selects a point on the map a red circle will appear to demonstrate that point. Once 4 points have been selected these points a green polygon will appear on the map connecting the points and display's the area it is searching in. The search is limited to 4 points and can't be any more or less then that. The info box will present all the stadiums found in the area. If a stadium is clicked in the info box it will open the popup on the map and move the map to that stadium's location. The area that is being searched in is marked with green on the map and the stadiums found are marked with a blue circle marker. These markers can all be selected to see the pop up information for that stadium. Only the points selected to make the area, the area and the stadium markers found in the area will be displayed.

Distance: This mode will find the distance between two stadiums. In this mode the user can select two stadium markers and it will then calculate the distance between them. When the user selects a stadium marker a red circle will appear around that marker signifying it has been selected. Once 2 stadium markers are selected it will then calculate the distance. The map will zoom to the two points and a red line will appear between them as well. The info box will then display the distance in kilometres between the two points. All markers stay displayed in this mode and all can be clicked to get the pop up information.

Setup Instructions:


Technology Stack:


Screenshots of Application:


Known Issues or limitations:
The radius search and nearest search are limited to stadium markers. You can't click anywhere on the map to get it to work a stadium marker must be selected. 
Area search is limited to 4 points. No more or less then 4 points can be used. Once 4 points are selected the search mode will run. In this mode stadium markers can't be selected to be used as points.

API Documentation: