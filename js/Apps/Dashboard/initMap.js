/// <reference path="nls/strings.js" />
/// <reference path="initMap.js" />

require(["dojo/parser",
                "esri/map",
                 "esri/IdentityManager",
                /* Custom Widgets */
             
               
                "emap/SearchBar/SearchBar",
                "emap/NavigationBar/NavigationBar",

                 "emap/SpatialReports/SpatialReports",
                "emap/PrintMap/PrintMap",
                "emap/Draw/Draw",
                "emap/GoToXY/GoToXY",
                "emap/LayerControl/LayerControl",
                 "esri/dijit/Bookmarks",
                "emap/Measurement/MeasureWidget",
                    "emap/SearchByZone/SearchByZone",
    "emap/SearchByRoad/SearchByRoad",
    "emap/SearchByPumpStation/SearchByPumpStation",
    "emap/SearchByParks/SearchByParks",
    "emap/SearchByOMContract/SearchByOMContract",
                "emap/BasicWidgets/BasicWidgets",
                "emap/AdvancedSearch/AdvancedSearch",
                 "emap/AdvancedFilter/AdvancedFilter",
                "emap/SpatialSearch/SpatialSearch",
                
                  
                  "emap/HoverWidget/HoverWidget",
                  "emap/LegendWidget/LegendWidget",
                   "esri/dijit/BasemapGallery",
                /* ends here */
                "application/bootstrapmap",
                "esri/layers/ArcGISDynamicMapServiceLayer",
                "esri/layers/ArcGISTiledMapServiceLayer",
                "esri/layers/ArcGISImageServiceLayer",
                "esri/layers/FeatureLayer",
                "esri/config",
                'dojo/_base/lang',
                "dojo/_base/declare",
                'dojo/topic',
                "dojo/promise/all",
                "esri/dijit/Legend",
                "esri/dijit/Popup",
                "dojo/dom-construct",
                "esri/geometry/webMercatorUtils", "dojo/dom",
                "esri/TimeExtent", "esri/dijit/TimeSlider",
                "dojo/_base/array", "dijit/registry",
                 "esri/dijit/AttributeInspector", "esri/tasks/query", "esri/tasks/QueryTask", "dijit/form/Button",
                 "esri/graphic", "dijit/TooltipDialog", "dijit/popup", "esri/lang", "esri/units",
                   "emap/Basemaps/Basemaps",
                    "emap/BookmarksCustom/BookmarksCustom",
                "dojo/i18n!emap/nls/stringsroot",
                "dojo/domReady!"],
          function (parser, Map, esriId,   SearchBar, NavigationBar, SpatialReports, PrintMap, Draw, GoToXY, LayerControl,Bookmarks,
                    MeasureWidget, SearchByZone, SearchByRoad, SearchByPumpStation, SearchByParks, SearchByOMContract,
                    BasicWidgets, AdvancedSearch,AdvancedFilter,
                    SpatialSearch,
                    HoverWidget, LegendWidget,BasemapGallery,
                    BootstrapMap, ArcGISDynamicMapServiceLayer, ArcGISTiledMapServiceLayer, ArcGISImageServiceLayer, FeatureLayer,
                    esriConfig, lang, declare, topic, all, Legend, Popup, domConstruct, webMercatorUtils, dom, TimeExtent, TimeSlider,
                    arrayUtils, registry, AttributeInspector, Query, QueryTask, Button,
                    Graphic, TooltipDialog, dijitPopup, esriLang, Units, Basemaps, BookmarksCustom
                    , i18n
                    ) {

              //'use strict';
              parser.parse();

              dojo.requireLocalization("emap", "stringsroot");
              dojo.addOnLoad(function () {
                  var i18n;

                  if (location.search.substring(1) == "")
                      i18n = dojo.i18n.getLocalization("emap", "stringsroot", "en");
                  else
                      i18n = dojo.i18n.getLocalization("emap", "stringsroot", "ar");

                  document.title = i18n["DashboardTitle"];

                  dojo.query("a", dojo.byId('leftmenu')).forEach(
                   function (node) {
                       node.setAttribute("data-original-title", i18n[node.id]);
                   }
                );

                  dojo.query(".i18nReplace").forEach(function (node, index, arr) {
                      node.innerHTML = dojo.replace(node.innerHTML, { i18n: i18n });
                      // blindly doing this, does not support nested tags.
                      // you could add conditional logic to check for children 
                      // and if they exist separately process them, otherwise 
                      // replace the html.
                  });



              });


              //var proxyUrl = "";//following condition is help in dev in environment pathssss
              //if (window.location.hostname == "localhost") {
              //    proxyUrl = "../proxy/proxy.ashx";
              //}
              //else {
              //    proxyUrl = "../../adfcawebservices/proxy/proxy.ashx";
              //}
              //esriConfig.defaults.io.proxyUrl = proxyUrl;

              esriConfig.defaults.io.alwaysUseProxy = false;
              esriConfig.defaults.io.timeout = 300000;
              esriConfig.defaults.io.postLength = 1000;

              //esri.config.defaults.io.corsEnabledServers.push("sampleserver1.arcgisonline.com");
              esri.config.defaults.io.corsEnabledServers.push("sampleserver6.arcgisonline.com");
              esri.config.defaults.io.corsEnabledServers.push(CurrentMapHostName);
              esri.config.defaults.io.corsEnabledServers.push("https://youtube.com");
              esri.config.defaults.io.corsEnabledServers.push("http://youtube.com");
              esri.config.defaults.io.corsEnabledServers.push("https://www.youtube.com");
              esri.config.defaults.io.corsEnabledServers.push("http://www.youtube.com");
           
              //esri.config.defaults.io.corsEnabledServers.push("geoportal.abudhabi.ae");
             

              esriConfig.defaults.map.basemaps.eMapVectorBaseMap = {
                  baseMapLayers: [
                    { url: configOptions.basemapUrlVector }
                  ],
                  title: "eMapVectorBaseMap"
              };
              esriConfig.defaults.map.basemaps.eMapSatelliteMap = {
                  baseMapLayers: [
                    { url: configOptions.basemapUrlSatelite }
                  ],
                  title: "eMapSatelliteMap"
              };
              esriConfig.defaults.map.basemaps.eMapArabicBaseMap = {
                  baseMapLayers: [
                    { url: configOptions.basemapUrlArabic }
                  ],
                  title: "eMapArabicMap"
              };
              var basemapTitle;
              if (location.search.substring(1) == "")
                  basemapTitle = "eMapVectorBaseMap";
              else
                  basemapTitle = "eMapArabicBaseMap";

              var map = new Map("viewDiv", {
                  basemap: "streets",//"eMapVectorBaseMap",
                  center: configOptions.mapCenter, // longitude, latitude
                  zoom: configOptions.Zoom,
                  smartNavigation: false,
                  isZoomSlider: false,
                  logo: false
              });
              configOptions.CurrentMap = map;

             


              $("#liCamera").click(function () {
                  if ($("#liCamera").find("i").hasClass("fa-dot-circle-o"))
                      $("#liCamera").find("i").removeClass("fa-dot-circle-o").addClass("fa-circle-o");
                  else
                      $("#liCamera").find("i").addClass("fa-dot-circle-o").removeClass("fa-circle-o");

                  toggleLayer('Camera', 'liCamera');
              });
              $("#liIncident").click(function () {
                  if ($("#liIncident").find("i").hasClass("fa-dot-circle-o"))
                      $("#liIncident").find("i").removeClass("fa-dot-circle-o").addClass("fa-circle-o");
                  else
                      $("#liIncident").find("i").addClass("fa-dot-circle-o").removeClass("fa-circle-o");
                  toggleLayer("Incident", liIncident);
              });
              $("#liPoliceCars").click(function () {
                  if ($("#liPoliceCars").find("i").hasClass("fa-dot-circle-o"))
                      $("#liPoliceCars").find("i").removeClass("fa-dot-circle-o").addClass("fa-circle-o");
                  else
                      $("#liPoliceCars").find("i").addClass("fa-dot-circle-o").removeClass("fa-circle-o");
                  toggleLayer("PoliceCars", liPoliceCars);
              });
              
              $("#liPoliceStations").click(function () {
                  if ($("#liPoliceStations").find("i").hasClass("fa-dot-circle-o"))
                      $("#liPoliceStations").find("i").removeClass("fa-dot-circle-o").addClass("fa-circle-o");
                  else
                      $("#liPoliceStations").find("i").addClass("fa-dot-circle-o").removeClass("fa-circle-o");
                  toggleLayer("PoliceStations", liPoliceStations);
              });
              $("#liDrones").click(function () {
                  if ($("#liDrones").find("i").hasClass("fa-dot-circle-o"))
                      $("#liDrones").find("i").removeClass("fa-dot-circle-o").addClass("fa-circle-o");
                  else
                      $("#liDrones").find("i").addClass("fa-dot-circle-o").removeClass("fa-circle-o");
                  toggleLayer("Drones", liDrones);
              });
              $("#liWeather").click(function () {
                  if ($("#liWeather").find("i").hasClass("fa-dot-circle-o"))
                      $("#liWeather").find("i").removeClass("fa-dot-circle-o").addClass("fa-circle-o");
                  else
                      $("#liWeather").find("i").addClass("fa-dot-circle-o").removeClass("fa-circle-o");
                  toggleLayer("WeatherStations", liWeather);
              });
             

              //add the basemap gallery, in this case we'll display maps from ArcGIS.com including bing maps
              //var basemapGallery = new BasemapGallery({
              //    showArcGISBasemaps: true,
              //    map: map
              //}, "basemapDiv");
              //basemapGallery.startup();

              var Basemapwidget = new Basemaps({ map: configOptions.CurrentMap })
              Basemapwidget.startup();

              //basemapGallery.on("error", function (msg) {
              //    console.log("basemap gallery error:  ", msg);
              //});


              require(["dojo/ready", "esri/map", "dojo/on"], function (ready, Map, on) {

                  // set the current mapClickMode
                  topic.subscribe('mapClickMode/setCurrent', lang.hitch(this, function (mode) {
                      configOptions.CurrentMapCommand = mode;
                  }));

                  // set the current mapClickMode to the default mode
                  topic.subscribe('mapClickMode/setDefault', lang.hitch(this, function () {
                      topic.publish('mapClickMode/setCurrent', configOptions.CurrentMapDefaultCommand);
                  }));

                  topic.subscribe('layerControl/toggleOnheader', lang.hitch(this, function (layerid,layervisibility) {
                      
                      if(layerid=="Camera")
                      {
                          if(layervisibility)
                              $("#liCamera").find("i").removeClass("fa-circle-o").addClass("fa-dot-circle-o");
                          else
                              $("#liCamera").find("i").addClass("fa-circle-o").removeClass("fa-dot-circle-o");
                      }
                      if(layerid=="Incident")
                      {
                          if (layervisibility)
                              $("#liIncident").find("i").removeClass("fa-circle-o").addClass("fa-dot-circle-o");
                          else
                              $("#liIncident").find("i").addClass("fa-circle-o").removeClass("fa-dot-circle-o");
                      }
                      if(layerid=="PoliceCars")
                      {
                          if (layervisibility)
                              $("#liPoliceCars").find("i").removeClass("fa-circle-o").addClass("fa-dot-circle-o");
                          else
                              $("#liPoliceCars").find("i").addClass("fa-circle-o").removeClass("fa-dot-circle-o");
                      }
                      if(layerid=="PoliceStations")
                      {
                          if (layervisibility)
                              $("#liPoliceStations").find("i").removeClass("fa-circle-o").addClass("fa-dot-circle-o");
                          else
                              $("#liPoliceStations").find("i").addClass("fa-circle-o").removeClass("fa-dot-circle-o");
                      }
                      if(layerid=="Drones")
                      {
                          if (layervisibility)
                              $("#liDrones").find("i").removeClass("fa-circle-o").addClass("fa-dot-circle-o");
                          else
                              $("#liDrones").find("i").addClass("fa-circle-o").removeClass("fa-dot-circle-o");
                      }
                      if(layerid=="WeatherStations")
                      {
                          if (layervisibility)
                              $("#liWeather").find("i").removeClass("fa-circle-o").addClass("fa-dot-circle-o");
                          else
                              $("#liWeather").find("i").addClass("fa-circle-o").removeClass("fa-dot-circle-o");
                      }
                                          
                  }));



                  // This function won't run until the DOM has loaded and other modules that register have run.

                  var mapLoadevent = configOptions.CurrentMap.on("load", function (evt) {
                      mapLoadevent.remove();

                      createTOC(configOptions.CurrentMap, configOptions.operationalLayers);
                      //intializeDashboard(configOptions.CurrentMap);
                      initializeWidgets();
                      //createLegend();
                      //showScale();

                      //after map loads, connect to listen to mouse move & drag events
                      //map.on("mouse-move", showCoordinates);
                      //map.on("mouse-drag", showCoordinates);
                      map.on('extent-change', function (evt) {
                          //topic.publish('mapClickMode/clearSpatialGraphic', 'SpatialGraphicClear');
                          //intializeDashboard(evt);
                          // showScale();
                      });

                      $("#divLoading").css("display", "none");
                      var src = GetParameterValues('src');
                    


                      if (typeof (src) != 'undefined') {
                        
                          if (src == "policecars") {
                              showOnlySrcLayers('PoliceCars');
                              $("#liCamera").find("i").removeClass("fa-dot-circle-o").addClass("fa-circle-o");
                              $("#liIncident").find("i").removeClass("fa-dot-circle-o").addClass("fa-circle-o");
                              $("#liDrones").find("i").removeClass("fa-dot-circle-o").addClass("fa-circle-o");
                              $("#liWeather").find("i").removeClass("fa-dot-circle-o").addClass("fa-circle-o");
                              $("#liPoliceStations").find("i").removeClass("fa-dot-circle-o").addClass("fa-circle-o");
                          }
                          if (src == "incident") {
                              showOnlySrcLayers('Incident');
                              $("#liCamera").find("i").removeClass("fa-dot-circle-o").addClass("fa-circle-o");
                              $("#liPoliceCars").find("i").removeClass("fa-dot-circle-o").addClass("fa-circle-o");
                              $("#liDrones").find("i").removeClass("fa-dot-circle-o").addClass("fa-circle-o");
                              $("#liWeather").find("i").removeClass("fa-dot-circle-o").addClass("fa-circle-o");
                              $("#liPoliceStations").find("i").removeClass("fa-dot-circle-o").addClass("fa-circle-o");
                          }
                          if (src == "camera")
                          {
                              showOnlySrcLayers('Camera');
                              $("#liIncident").find("i").removeClass("fa-dot-circle-o").addClass("fa-circle-o");
                              $("#liPoliceCars").find("i").removeClass("fa-dot-circle-o").addClass("fa-circle-o");
                              $("#liDrones").find("i").removeClass("fa-dot-circle-o").addClass("fa-circle-o");
                              $("#liWeather").find("i").removeClass("fa-dot-circle-o").addClass("fa-circle-o");
                              $("#liPoliceStations").find("i").removeClass("fa-dot-circle-o").addClass("fa-circle-o");
                          }
                             
                      }

                  });

                  // Listen to the layerControl events and recreate the TOC
                  topic.subscribe('LayerControl/ReLoad', lang.hitch(this, function (LayerControlData) {

                      var widget = registry.byId("tocWidget");
                    
                      widget.destroy(true); //distroy the widget preserve nodes
                      domConstruct.empty("tocWidget"); //remove all the inner node                      
                      createTOC(LayerControlData.CurrentMap, LayerControlData.operationalLayers);                   
                  }));




              });


             


              function showScale() {
                  require(["esri/geometry/scaleUtils"
                  ], function (scaleUtils) {

                      var scale = scaleUtils.getScale(map);

                      dom.byId("scale").innerHTML = "<span style='color:navy'>" + i18n.ScaleLabel + ":</span>&nbsp; 1:" + Math.round(scale);

                  });
              }

              //Dashboard functionalities
              function getFacilityData(evt) {
                  var app = {};
                  // query task and query for Clinics
                  app.qtClinics = new QueryTask("https://smartgeoapps.com/arcgis2/rest/services/Public/ADFCA_Facilites/MapServer/0");
                  app.qClinics = new Query();
                  // query task and query for CustomerService 
                  app.qtCustomers = new QueryTask("https://smartgeoapps.com/arcgis2/rest/services/Public/ADFCA_Facilites/MapServer/2");
                  app.qCustomers = new Query();
                  // query task and query for Farmerserverice 
                  app.qtFarmers = new QueryTask("https://smartgeoapps.com/arcgis2/rest/services/Public/ADFCA_Facilites/MapServer/3");
                  app.qFarmers = new Query();
                  // query task and query for HayCenters 
                  app.qtHaycenter = new QueryTask("https://smartgeoapps.com/arcgis2/rest/services/Public/ADFCA_Facilites/MapServer/1");
                  app.qHaycenter = new Query();
                  app.qClinics.returnGeometry = app.qCustomers.returnGeometry = app.qFarmers.returnGeometry = app.qHaycenter.returnGeometry = true;
                  app.qClinics.outFields = app.qCustomers.outFields = app.qFarmers.outFields = app.qHaycenter.outFields = ["*"];
                  app.qClinics.geometry = app.qCustomers.geometry = app.qFarmers.geometry = app.qHaycenter.geometry = evt.extent;
                  var clinics = app.qtClinics.execute(app.qClinics);
                  var customers = app.qtCustomers.execute(app.qCustomers);
                  var farmers = app.qtFarmers.execute(app.qFarmers);
                  var haycenters = app.qtHaycenter.execute(app.qHaycenter);

                  var promises = all([clinics, customers, farmers, haycenters]);
                  promises.then(handleQueryResults);
              }
              
              function showOnlySrcLayers(srcLayer)
              {
                  var layers = configOptions.CurrentMap.layerIds //$(".layerControlTableLabel");
                  for (var i = 0; i < layers.length; i++) {
                      var srcLayer = srcLayer.replace(" ", "");
                      var layer1 = configOptions.CurrentMap.getLayer(layers[i]);
                      if (layer1.id == "layer0")
                          continue;

                      layer1.hide();
                  
                      if (layers[i] == srcLayer) {
                          layer1.show();
                          ////var previousSibling = $(layers[i]).prev();
                          ////var checkbox = previousSibling.find("i");
                          ////var layer = configOptions.CurrentMap.getLayer(srcLayer);
                          ////if (checkbox && layer) {
                          ////    if (checkbox.hasClass("fa-dot-circle-o")) {
                          ////        checkbox.removeClass("fa-dot-circle-o").addClass("fa-circle-o");
                          ////        $("#" + listID.id + " ").css("background-color", "lightcoral");
                          ////        layer.hide();
                          ////    }
                          ////    else {
                          ////        checkbox.addClass("fa-dot-circle-o").removeClass("fa-circle-o");
                          ////        $("#" + listID.id + " ").css("background-color", "#008755");
                          ////        layer.show();
                          ////    }
                          ////}

                      }
                  }
              }
           
              function toggleLayer(clicedItem,listID) {
                  var layers = $(".layerControlTableLabel");
                  for (var i = 0; i < layers.length; i++) {
                      var clicedItem = clicedItem.replace(" ","");
                      if (layers[i].textContent.trim() == clicedItem) {
                          var previousSibling = $(layers[i]).prev();
                          var checkbox = previousSibling.find("i");
                          var layer = configOptions.CurrentMap.getLayer(clicedItem);
                          if (checkbox && layer) {
                              if (checkbox.hasClass("fa-dot-circle-o")) {
                                  checkbox.removeClass("fa-dot-circle-o").addClass("fa-circle-o");
                                 // $("#" + listID.id + " ").css("background-color", "lightcoral");
                                  layer.hide();
                              }
                              else {
                                  checkbox.addClass("fa-dot-circle-o").removeClass("fa-circle-o");
                                  //$("#" + listID.id + " ").css("background-color", "#008755");
                                  layer.show();
                              }
                          }

                      }
                  }
              }

              function DrawTheChart(ChartData, ChartOptions, ChartId, ChartType) {
                  eval('var myLine = new Chart(document.getElementById(ChartId).getContext("2d")).' + ChartType + '(ChartData,ChartOptions);document.getElementById(ChartId).getContext("2d").stroke();')
              }

              function intializeDashboard(evt) {
                  getFacilityData(evt);
              }

              function handleQueryResults(results) {
                  var chartData = [results[0].features.length, results[0].features.length, results[1].features.length, results[2].features.length, results[3].features.length];
                  var ChartData = [
                  { value: results[0].features.length, color: 'rgba(52,152,219,1)', title: 'Clinics' },
                  { value: results[1].features.length, color: 'rgba(46,204,113,1)', title: 'Customer Service' },
                  { value: results[2].features.length, color: 'rgba(155,89,182,1)', title: 'Farmer Service' },
                  { value: results[3].features.length, color: 'rgba(241,196,15,1)', title: 'Hay Centers' }, ];
                  ChartOptions = { decimalSeparator: ".", thousandSeparator: ",", spaceLeft: 12, spaceRight: 12, spaceTop: 12, spaceBottom: 12, scaleLabel: "<%=value+''%>", yAxisMinimumInterval: 'none', scaleShowLabels: true, scaleShowLine: true, scaleLineStyle: "solid", scaleLineWidth: 1, scaleLineColor: "rgba(0,0,0,0.6)", scaleOverlay: false, scaleOverride: false, scaleSteps: 10, scaleStepWidth: 10, scaleStartValue: 0, inGraphDataShow: true, inGraphDataTmpl: '<%=v2%>', inGraphDataFontFamily: "'Open Sans'", inGraphDataFontStyle: "normal bold", inGraphDataFontColor: "rgba(5,5,5,0.84)", inGraphDataFontSize: 14, inGraphDataPaddingX: 0, inGraphDataPaddingY: -5, inGraphDataAlign: "center", inGraphDataVAlign: "middle", inGraphDataXPosition: 2, inGraphDataYPosition: 3, inGraphDataAnglePosition: 2, inGraphDataRadiusPosition: 2, inGraphDataRotate: 0, inGraphDataPaddingAngle: 0, inGraphDataPaddingRadius: 19, inGraphDataBorders: false, inGraphDataBordersXSpace: 1, inGraphDataBordersYSpace: 1, inGraphDataBordersWidth: 1, inGraphDataBordersStyle: "solid", inGraphDataBordersColor: "rgba(0,0,0,1)", legend: true, maxLegendCols: 1, legendBlockSize: 18, legendFillColor: 'rgba(255,255,255,0.00)', legendColorIndicatorStrokeWidth: 1, legendPosX: 4, legendPosY: -2, legendXPadding: 0, legendYPadding: 0, legendBorders: false, legendBordersWidth: 1, legendBordersStyle: "solid", legendBordersColors: "rgba(102,102,102,1)", legendBordersSpaceBefore: 5, legendBordersSpaceLeft: 5, legendBordersSpaceRight: 5, legendBordersSpaceAfter: 5, legendSpaceBeforeText: 5, legendSpaceLeftText: 5, legendSpaceRightText: 5, legendSpaceAfterText: 5, legendSpaceBetweenBoxAndText: 5, legendSpaceBetweenTextHorizontal: 10, legendSpaceBetweenTextVertical: 12, legendFontFamily: "Open Sans", legendFontStyle: "normal normal", legendFontColor: "rgba(255,255,255,1.00)", legendFontSize: 12, showYAxisMin: false, rotateLabels: "smart", xAxisBottom: true, yAxisLeft: true, yAxisRight: false, scaleFontFamily: "Open Sans", scaleFontStyle: "normal normal", scaleFontColor: "rgba(0,0,0,1)", scaleFontSize: 12, pointLabelFontFamily: "'Open Sans'", pointLabelFontStyle: "normal normal", pointLabelFontColor: "rgba(102,102,102,1)", pointLabelFontSize: 12, angleShowLineOut: true, angleLineStyle: "solid", angleLineWidth: 1, angleLineColor: "rgba(0,0,0,0.1)", percentageInnerCutout: 50, scaleShowGridLines: true, scaleGridLineStyle: "solid", scaleGridLineWidth: 1, scaleGridLineColor: "rgba(0,0,0,0.1)", scaleXGridLinesStep: 1, scaleYGridLinesStep: 3, segmentShowStroke: true, segmentStrokeStyle: "solid", segmentStrokeWidth: 2, segmentStrokeColor: "rgba(255,255,255,1.00)", datasetStroke: true, datasetFill: true, datasetStrokeStyle: "solid", datasetStrokeWidth: 2, bezierCurve: true, bezierCurveTension: 0.4, pointDotStrokeStyle: "solid", pointDotStrokeWidth: 1, pointDotRadius: 3, pointDot: true, scaleTickSizeBottom: 5, scaleTickSizeTop: 5, scaleTickSizeLeft: 5, scaleTickSizeRight: 5, barShowStroke: false, barBorderRadius: 0, barStrokeStyle: "solid", barStrokeWidth: 1, barValueSpacing: 15, barDatasetSpacing: 0, scaleShowLabelBackdrop: true, scaleBackdropColor: 'rgba(255,255,255,0.75)', scaleBackdropPaddingX: 2, scaleBackdropPaddingY: 2, animation: true };
                  DrawTheChart(ChartData, ChartOptions, "chart-01", "Pie");
                  $('.clinics').text(results[0].features.length);
                  $('.cusService').text(results[1].features.length);
                  $('.farService').text(results[2].features.length);
                  $('.hayCenter').text(results[3].features.length);
                  staffSummaryReport(results);

                  var tabularData = "<table class=\"table flipTableInfo\"><thead><tr><th>Facility Name</th><th>Total Count</th></tr></thead>"
                                    + "<tbody>"
                                    + "<tr><td>Clinics</td><td>" + results[0].features.length + "</td></tr>"
                                    + "<tr><td>Customer Service</td><td>" + results[1].features.length + "</td></tr>"
                                    + "<tr><td>Farmer Service</td><td>" + results[2].features.length + "</td></tr>"
                                    + "<tr><td>Hay Centers</td><td>" + results[3].features.length + "</td></tr>"
                                    + "</table>";
                  $(".facilityInfo").empty();
                  $(".facilityInfo").append(tabularData);
                  console.log(results);
              }

              function staffSummaryReport(facilityResult) {
                  for (var i = 0; i < facilityResult.length; i++) {
                      var staffCnt = 0;
                      for (var j = 0; j < facilityResult[i].features.length; j++) {
                          if (i != 0) {
                              staffCnt = staffCnt + facilityResult[i].features[j].attributes.WORKING_ST;
                          }
                          else {
                              staffCnt = staffCnt + facilityResult[i].features[j].attributes.WORKING_STAFF;
                          }


                      }
                      if (i == 0) {
                          $('.clinicStaff').text(staffCnt);
                      }
                      else if (i == 1) {
                          $('.cusServiceStaff').text(staffCnt);

                      }
                      else if (i == 2) {
                          $('.farServiceStaff').text(staffCnt);

                      }
                      else if (i == 3) {
                          $('.hayCenterStaff').text(staffCnt);
                      }


                  }

              }

              function showCoordinates(evt) {
                  //the map is in web mercator but display coordinates in geographic (lat, long)
                  var mp = webMercatorUtils.webMercatorToGeographic(evt.mapPoint);
                  //display mouse coordinates
                  dom.byId("info").innerHTML = "<span style='color:navy'>" + i18n.LongLabel + ":&nbsp;</span> " + evt.mapPoint.x.toFixed(6) + "&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span style='color:navy'>" + i18n.LatLabel + ":&nbsp;</span> " + evt.mapPoint.y.toFixed(6);
              }

              /* THIS METHOD IS USED TO CREATE THE TOC */
              function createTOC(CurrentMap, operationalLayers) {


                  try {
                      var layerControlLayerInfos = [];

                      var layer;

                      for (var i = 0; i < operationalLayers.length; i++) {
                          if (operationalLayers[i].type == 'dynamic') {
                              layer = new ArcGISDynamicMapServiceLayer(operationalLayers[i].url, operationalLayers[i].options);
                              var lyr = CurrentMap.addLayer(layer);

                          }
                          else if (operationalLayers[i].type == 'tiled') {
                              layer = new ArcGISTiledMapServiceLayer(operationalLayers[i].url, operationalLayers[i].options);
                              CurrentMap.addLayer(layer);
                          }
                          else if (operationalLayers[i].type == 'feature') {
                              // alert(operationalLayers[i].url);
                              layer = new FeatureLayer(operationalLayers[i].url, operationalLayers[i].options, {
                                  mode: esri.layers.FeatureLayer.MODE_SELECTION,
                                  outFields: operationalLayers[i].options.outFields
                              });

                              CurrentMap.addLayer(layer);
                          }
                          else if (operationalLayers[i].type == 'image') {
                              layer = new ArcGISImageServiceLayer(operationalLayers[i].url, operationalLayers[i].options);
                              CurrentMap.addLayer(layer);
                          }
                          //LayerControl LayerInfos array
                          layerControlLayerInfos.unshift({ //unshift instead of push to keep layer ordering in LayerControl intact
                              layer: layer,
                              type: operationalLayers[i].type,
                              title: operationalLayers[i].title,
                              controlOptions: operationalLayers[i].layerControlLayerInfos
                          });





                      }



                      // $("#mapSidebar").css("height", $("#mapDiv").height());

                      //if (configOptions.widgets.layerControl.options.map)
                      configOptions.widgets.layerControl.options.map = CurrentMap;
                      //if (configOptions.widgets.layerControl.options.layerControlLayerInfos)
                      configOptions.widgets.layerControl.options.layerControlLayerInfos = null;
                      configOptions.widgets.layerControl.options.layerControlLayerInfos = layerControlLayerInfos;

                      //create the widget
                      var tocWidget = new LayerControl(configOptions.widgets.layerControl.options, "tocWidget");
                      tocWidget.startup();

                      createLegend();

                    

                  }
                  catch (e) {
                      console.log("Error while creating TOC:" + e);
                  }
              }
              function GetParameterValues(param) {
                  var url = window.location.href.slice(window.location.href.indexOf('?') + 1).split('&');
                  for (var i = 0; i < url.length; i++) {
                      var urlparam = url[i].split('=');
                      if (urlparam[0] == param) {
                          return urlparam[1];
                      }
                  }
              }
              function createLegend() {



                  var legendDijit;
                  //alert("creata legend");
                  legendDijit = new LegendWidget({
                      map: configOptions.CurrentMap,
                      respectCurrentMapScale:true
                  }, "legendDiv");
                  legendDijit.startup();

                  //refresh the Legend event
                  topic.subscribe('mapLegend/refresh', lang.hitch(this, function (evtdata) {

                      legendDijit.refresh();
                  }));

              }
              
             
              function initializeWidgets() {


                  try {
                      //var basicWidget = new BasicWidgets({
                      //    map: configOptions.CurrentMap,
                      //    overview: configOptions.widgets.overview.include,
                      //    scalebar: configOptions.widgets.scalebar.include,
                      //    locateNode: configOptions.widgets.locateNode.include,
                      //    homeButton: configOptions.widgets.homeButton.include,
                      //}, "locateNode");
                      //basicWidget.startup();

                      //var FF = new AdvancedFacilityFinder({ map: configOptions.CurrentMap, config: configOptions.widgets.facilityfinder.options }, "facilityFinder");
                      //FF.startup();

                      //var SFF = new FacilityFinder({ map: configOptions.CurrentMap, config: configOptions.widgets.search.options }, "simpleFacilityFinder");
                      //SFF.startup();

                      //var SB = new SearchBar({ map: configOptions.CurrentMap, theme: 'testtheme', config: configOptions.widgets.search.options }, "searchBarParentDiv");
                      //SB.startup();



                      var NB = NavigationBar({ map: configOptions.CurrentMap, config: configOptions.widgets.navigation.options, layers: configOptions.operationalLayers }, "NavToolbar");
                      NB.startup();

                      var printwidget = new PrintMap({ map: configOptions.CurrentMap, config: configOptions.widgets.print.options }, "printdiv");
                      printwidget.startup();

                      var drawWidget = new Draw({ map: configOptions.CurrentMap }, "draw_pnldrawTools");
                      drawWidget.startup();

                      var SSWidget = new SpatialSearch({ map: configOptions.CurrentMap, config: configOptions.widgets.spatialSearch.options, layers: configOptions.operationalLayers }, "spatialSearchWidget");
                      SSWidget.startup();


                      //var measureWidget = new Measurement({ map: configOptions.CurrentMap }, "MeasureDiv");
                      var meaWidget = new MeasureWidget({
                          map: configOptions.CurrentMap, defaultAreaUnit: Units.SQUARE_METERS,
                          defaultLengthUnit: Units.METERS,
                      }, "MeasureDiv");
                      meaWidget.startup();



                      var bookmarks = new BookmarksCustom({
                          map: configOptions.CurrentMap
                      }, "bookmarks")

                      var AFWidget = new AdvancedFilter({ map: configOptions.CurrentMap }, "advancedFilter");
                      AFWidget.startup();
                  } catch (e) {
                      console.log(e);
                  }

              }


          });