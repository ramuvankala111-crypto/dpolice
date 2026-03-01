define([
    "dojo/dom",
     "dojo/_base/Color",
    "dojo/Evented",
    "dojo/_base/declare",
    "dojo/_base/lang",
    'dojo/topic',
    "dojo/has", // feature detection
    "dojo/promise/all",
    "esri/kernel", // esri namespace
    "dijit/_WidgetBase",
    "dijit/a11yclick", // Custom press, release, and click synthetic events which trigger on a left mouse click, touch, or space/enter keyup.
    "dijit/_TemplatedMixin",
    'dijit/_WidgetsInTemplateMixin',
    "dojo/on",
    "dojo/Deferred",
    "dojo/text!emap/NavigationBar/templates/NavigationBar.html", // template html
    "dojo/i18n!emap/NavigationBar/nls/strings", // localization
    "dojo/dom-class",
    "dojo/dom-style",
    "esri/toolbars/navigation",
    "esri/tasks/IdentifyTask",
    "esri/tasks/IdentifyParameters",
    "esri/tasks/query",
    "esri/tasks/QueryTask",

    "esri/dijit/PopupTemplate",
    "esri/symbols/SimpleMarkerSymbol",
    "dojo/dom-construct",
    'dojo/_base/array',
     "esri/layers/ArcGISTiledMapServiceLayer",
     'esri/layers/GraphicsLayer',
     'esri/graphic', 'esri/geometry/webMercatorUtils',
   'xstyle/css!../NavigationBar/css/NavigationBar.css'
],
function (
    dom,
    Color,
    Evented,
    declare,
    lang,
    topic,
    has,all, esriNS,
    _WidgetBase, a11yclick, _TemplatedMixin, _WidgetsInTemplateMixin,
    on,
    Deferred,
    dijitTemplate, i18n,
    domClass, domStyle,
    Navigation, IdentifyTask, IdentifyParameters, Query, QueryTask,
    PopupTemplate, SimpleMarkerSymbol, domConstruct, array, ArcGISTiledMapServiceLayer, GraphicsLayer, Graphic, webMercatorUtils
) {
    var Widget = declare("emap.NavigationBar", [_WidgetBase, _TemplatedMixin, Evented], {

        // template HTML
        templateString: dijitTemplate,
        theme: "HomeButton",
        map: null,
        visible: true,
        navToolbar: null,
        identifyLayerUrl: null,
        layerIds: null,
        CurrentMapCommand: '',
        idParams: null,
        featuresGraphicsLayer:null,

        // lifecycle: 1
        constructor: function (options, srcRefNode) {

            // mix in settings and defaults           
            options = options || {};
            lang.mixin(this, options); //update the properties

            // widget node
            this.domNode = srcRefNode;

            // store localized strings
            this._i18n = i18n;
            idParams = new esri.tasks.IdentifyParameters();

        },
        // bind listener for button to action
        postCreate: function () {
            try {
                this.inherited(arguments);
                var currentWidget = this;
                topic.subscribe('mapClickMode/setCurrent', lang.hitch(this, function (mode) {
                    
                    currentWidget.CurrentMapCommand = mode;
                    if (currentWidget.CurrentMapCommand != "zoom") {
                        console.log("disable Zoom");
                        currentWidget.navToolbar.deactivate();
                    }
                    //$(".customToottip").css("display", "none");
                    topic.publish("map/turnOffcustomTooltip");
                }));


            }
            catch (e) {
                console.log(e);
            }

        },
        // start widget. called by user
        startup: function () {
            try {
                var currentWidget = this;
                

                // map not defined
                if (!currentWidget.map) {
                    currentWidget.destroy();
                    console.log('Navigation::map required');
                }
                // when map is loaded
                if (currentWidget.map.loaded) {
                    var graphicLayer = new GraphicsLayer();
                    currentWidget.featuresGraphicsLayer = currentWidget.map.addLayer(graphicLayer);
                    currentWidget._init();
                } else {
                    on.once(currentWidget.map, "load", lang.hitch(this, function () {
                        currentWidget._init();
                    }));
                }
                currentWidget.createNavigationalTools();
               
            }
            catch (e) {
                console.log(e);
            }
        },
        createNavigationalTools: function () {
            try {
                //navigation tools
                var currentWidget = this;
                currentWidget.navToolbar = new Navigation(currentWidget.map);
                currentWidget.navToolbar.on("extent-history-change", function () {
                    currentWidget.extentHistoryChangeHandler();
                });

                $(currentWidget.btnZoomIn).click(function () {
                    topic.publish('mapClickMode/setCurrent', 'zoom');
                    currentWidget.navToolbar.activate(Navigation.ZOOM_IN);
                });


                $(currentWidget.btnZoomOut).click(function () {
                    topic.publish('mapClickMode/setCurrent', 'zoom');
                    currentWidget.navToolbar.activate(Navigation.ZOOM_OUT);
                });

                $(currentWidget.btnZoomFull).click(function () {
                    topic.publish('mapClickMode/setCurrent', 'zoom');
                    //currentWidget.navToolbar.zoomToFullExtent();
                    currentWidget.map.centerAndZoom(configOptions.mapCenter, configOptions.Zoom);

                });

                $(currentWidget.btnZoomPrev).click(function () {
                    topic.publish('mapClickMode/setCurrent', 'zoom');
                    currentWidget.navToolbar.zoomToPrevExtent();
                });

                $(currentWidget.btnZoomNext).click(function () {
                    topic.publish('mapClickMode/setCurrent', 'zoom');
                    currentWidget.navToolbar.zoomToNextExtent();
                });

                $(currentWidget.btnPan).click(function () {
                    topic.publish('mapClickMode/setCurrent', 'pan');
                    currentWidget.navToolbar.activate(Navigation.PAN);
                });

                $(currentWidget.btnGoogleMap).click(function () {
                    currentWidget.navToolbar.deactivate();
                    currentWidget.ShowGoogleMap();
                });

                $(currentWidget.btnStreetMap).click(function () {
                    currentWidget.navToolbar.deactivate();
                    currentWidget.ShowStreetMap();
                });

                $(currentWidget.btnZoomDisable).click(function () {
                    topic.publish('mapClickMode/setCurrent', 'nocommand');
                    currentWidget.navToolbar.deactivate();
                });


                $(currentWidget.btnIdentify).click(function () {
                    topic.publish('mapClickMode/setCurrent', 'identify');
                    currentWidget.navToolbar.deactivate();
                    currentWidget.InitializeIdentify();

                });

                $(currentWidget.btnToogleBaseMap).click(function () {
                   
                    if (currentWidget.map.getBasemap() == "eMapVectorBaseMap" || currentWidget.map.getBasemap() == "eMapArabicBaseMap") {                      
                        currentWidget.map.setBasemap("eMapSatelliteMap");
                        $(currentWidget.btnToogleBaseMap).attr('class', 'satellitemap');
                        $(currentWidget.btnToogleBaseMap).attr("title", currentWidget._i18n.BasemapLabel);
                    }
                    else if (currentWidget.map.getBasemap() == "eMapSatelliteMap" && location.search.substring(1) == "ar")
                    {

                        currentWidget.map.setBasemap("eMapArabicBaseMap");
                        $(currentWidget.btnToogleBaseMap).attr('class', 'basemap');
                        $(currentWidget.btnToogleBaseMap).attr("title", currentWidget._i18n.SatilliteMapLabel);
                    }
                    else {
                        currentWidget.map.setBasemap("eMapVectorBaseMap");
                        $(currentWidget.btnToogleBaseMap).attr('class', 'basemap');
                        $(currentWidget.btnToogleBaseMap).attr("title", currentWidget._i18n.SatilliteMapLabel);
                    }
                    topic.publish('NavigationBar/toggleBasemap', currentWidget.map.getBasemap());
                    
                });




                $(currentWidget.btnclearGraphics).click(function () {

                    currentWidget.map.graphics.clear();

                });




                $(currentWidget.btnZoomPrev).addClass("disabled");
                $(currentWidget.btnZoomNext).addClass("disabled")

            }
            catch (e) {
                console.log(e);
            }
        },

        extentHistoryChangeHandler: function () {
            var currentWidget = this;
            if (currentWidget.navToolbar.isFirstExtent() == true)
                $(currentWidget.btnZoomPrev).addClass("disabled");
            else
                $(currentWidget.btnZoomPrev).removeClass("disabled");

            if (currentWidget.navToolbar.isLastExtent() == true)
                $(currentWidget.btnZoomNext).addClass("disabled");
            else
                $(currentWidget.btnZoomNext).removeClass("disabled");
        },



        deActivateZoomTools: function () {
            try {
                var currentWidget = this;
                currentWidget.map.disablePan();
                currentWidget.navToolbar.deactivate();
            }
            catch (e) {
                console.log(e);
            }
        },
        runIdentifies: function (evt) {
            
            var currentWidget = this;

            var layerInfos = currentWidget.layers;
            var layers = [];

            array.forEach(layerInfos, function (layerInfo) {

                var lyrId = layerInfo.options.id;
                var layer = currentWidget.map.getLayer(lyrId);
                if (layer) {
                    var url = layer.url;

                    if (typeof (layerInfo.identify) != 'undefined' && layerInfo.identify == true) {

                        if (layer.declaredClass === 'esri.layers.FeatureLayer') {
                            return;
                        }
                        layers.push({
                            ref: layer,
                            layerInfo: layerInfo
                        });
                    }
                }

            });


            layers = dojo.filter(layers, function (layer) {
                return layer.ref.getImageUrl //&& layer.visible;
            }); //Only dynamic layers have the getImageUrl function. Filter so you only query visible dynamic layers


            var tasks = dojo.map(layers, function (layer) {

                return new esri.tasks.IdentifyTask(layer.layerInfo.url);
            }); //map each visible dynamic layer to a new identify task, using the layer url
            var defTasks = dojo.map(tasks, function (task) {
                return new dojo.Deferred();
            }); //map each identify task to a new dojo.Deferred
            var dlTasks = new dojo.DeferredList(defTasks); //And use all of these Deferreds in a DeferredList3
            //dlTasks.then(currentWidget.showResults); //chain showResults onto your DeferredList
            dlTasks.then(function (r) {
                currentWidget.showResults(r)
            });

            var params = currentWidget.createIdentifyParams(layers, evt);


            idParams.width = currentWidget.map.width;
            idParams.height = currentWidget.map.height;
            idParams.geometry = evt.mapPoint;
            idParams.mapExtent = currentWidget.map.extent;

            for (i = 0; i < tasks.length; i++) { //Use 'for' instead of 'for...in' so you can sync tasks with defTasks
                try {

                    if (params[i].layerIds != null)
                        idParams.layerIds = params[i].layerIds;
                    else
                        idParams.layerIds = null;

                    tasks[i].execute(idParams, defTasks[i].callback, defTasks[i].errback); //Execute each task
                } catch (e) {
                    console.log("Error caught");
                    console.log(e);
                    defTasks[i].errback(e); //If you get an error for any task, execute the errback
                }
            }

            //currentWidget.map.infoWindow.show(evt.mapPoint, currentWidget.map.getInfoWindowAnchor(evt.screenPoint));
        },

        createIdentifyParams: function (layers, evt) {
            var currentWidget = this;
            var identifyParamsList = [];
            identifyParamsList.length = 0;
            dojo.forEach(layers, function (layer) {
                var idParams1 = new esri.tasks.IdentifyParameters();
                idParams1.width = currentWidget.map.width;
                idParams1.height = currentWidget.map.height;
                idParams1.geometry = evt.mapPoint;
                idParams1.mapExtent = currentWidget.map.extent;
                idParams1.layerOption = esri.tasks.IdentifyParameters.LAYER_OPTION_VISIBLE;

                idParams1.layerIds = null;
                if (typeof (layer.layerInfo.identifyLayerInfos) != 'undefined')
                    idParams1.layerIds = layer.layerInfo.identifyLayerInfos.layerIds;

                idParams1.tolerance = 3;
                idParams1.returnGeometry = true;
                identifyParamsList.push(idParams1);
            });
            return identifyParamsList;
        },


        showResults: function (r) {

            try {
                var currentWidget = this;

                var results = [];
                r = dojo.filter(r, function (result) {
                    return r[0];
                }); //filter out any failed tasks
                for (i = 0; i < r.length; i++) {
                    results = results.concat(r[i][1]);
                }
                if (results[0].layerName == "Drones") {
                    $("#myModal").modal("show");
                    return;
                }
                if (results[0].layerName == "Camera") {
                    $("#divLiveStream").show();
                    $("#divPlayback1").addClass("hide");
                    $("#divDate").addClass("hide");
                    $("#hypLiveStream").css("color", "white");
                    $("#hypPlayback").css("color", "#337ab7");
                    $("#ccRecords").modal("show");
                    return;
                }
                currentWidget.featuresGraphicsLayer.clear();
                results = dojo.map(results, function (result) {

                    var feature = result.feature;
                    feature.attributes.layerName = result.layerName;
                    var template = currentWidget.formatInfowindowContent(result)
                    feature.setInfoTemplate(template);
                    //Highlates the Near results
                   
                    if (feature.attributes.layerName == "Hay Centres (Fodder Centres)") {
                        var clinicFID = result.feature.attributes["Clinic_FID"];
                        var farSerFID = result.feature.attributes["FService_FID"];
                        var custSerFID = result.feature.attributes["CService_FID"];
                       // currentWidget.addGraphicToNearFeature(clinicFID, farSerFID, custSerFID);
                    }
                   


                    return feature;
                });
                if (results.length === 0) {
                    currentWidget.map.infoWindow.clearFeatures();
                } else {
                    currentWidget.map.infoWindow.setFeatures(results);
                }

                currentWidget.map.infoWindow.show(idParams.geometry);
                return results;
            }
            catch (e) {
                console.log(e);
            }
        },
        InitializeIdentify: function () {
            try {
                var currentWidget = this;
                currentWidget.deActivateZoomTools();
                currentWidget.map.infoWindow.hide();
                currentWidget.map.infoWindow.clearFeatures();
                currentWidget.map.infoWindow.setTitle(currentWidget._i18n.IdentifyingLabel);
                currentWidget.map.infoWindow.setContent('<div class="loading"></div>');
                currentWidget.map.infoWindow.resize(350, 240);
                idParams.tolerance = 12;
                idParams.returnGeometry = true;
                idParams.layerOption = esri.tasks.IdentifyParameters.LAYER_OPTION_VISIBLE;
               // currentWidget.map.infoWindow.setTitle("test");
                //identify task
                currentWidget.map.on("click",
                           function (evt) {
                               if (currentWidget.CurrentMapCommand == "identify") {
                                   currentWidget.runIdentifies(evt);
                               }
                           }
                  );
            }
            catch (e) {
                console.log(e);
            }

        },

        addGraphicToNearFeature: function (clinicFID,farmerSerFID,customerSerFID) {
            try {
                var currentWidget = this;
                // query task and query for clinics
                var qtClinics = new QueryTask("https://smartgeoapps.com/arcgis2/rest/services/Public/ADFCA_Facilites/MapServer/0");
                qClinics = new Query();
                // query task and query for parcels
                var qtCustomerSer = new QueryTask("https://smartgeoapps.com/arcgis2/rest/services/Public/ADFCA_Facilites/MapServer/2");
                qCustomerSer = new Query();
                // query task and query for parcels
                var qtFarmerSer = new QueryTask("https://smartgeoapps.com/arcgis2/rest/services/Public/ADFCA_Facilites/MapServer/3");
                qFarmerSer = new Query();
                qClinics.returnGeometry = qCustomerSer.returnGeometry = qFarmerSer.returnGeometry = true;
                qClinics.outFields = qCustomerSer.outFields = qFarmerSer.outFields = ["*"];
                qClinics.where = "OBJECTID =" + clinicFID;
                qCustomerSer.where = "OBJECTID =" + customerSerFID;
                qFarmerSer.where = "FID =" + farmerSerFID;

                clinics = qtClinics.execute(qClinics);
                customerService = qtCustomerSer.execute(qCustomerSer);
                farmerService = qtFarmerSer.execute(qFarmerSer);

               var promises = all([clinics, customerService, farmerService]);
               promises.then(function (results) {
                   currentWidget.featuresGraphicsLayer.clear();
                   var infoSymbol = new esri.symbol.PictureMarkerSymbol({
                       "angle": 0,
                       "xoffset": 0,
                       "yoffset": 12,
                       "type": "esriPMS",
                       "url": "img/pin.gif",
                       "contentType": "image/png",
                       "width": 24,
                       "height": 24
                   });
                   for (var i = 0; i < results.length; i++) {
                       var graphic = new Graphic(results[i].features[0].geometry, infoSymbol);
                       currentWidget.featuresGraphicsLayer.add(graphic);

                   }

               });
            } catch (e) {
                console.log(e);

            }

        },
        handleQueryResults: function (results, currentWidget) {

           // var currentWidget = this;
           // currentWidget.map.featuresGraphicsLayer.clear();
            var infoSymbol = new esri.symbol.PictureMarkerSymbol({
                "angle": 0,
                "xoffset": 0,
                "yoffset": 12,
                "type": "esriPMS",
                "url": "img/pin.gif",
                "contentType": "image/png",
                "width": 24,
                "height": 24
            });
            for (var i = 0; i < results.length; i++) {
                var graphic = new Graphic(results[i].features[0].geometry, infoSymbol);
                currentWidget.featuresGraphicsLayer.add(graphic);
               
            }

            console.log(results);
        },
        createInfoWindow: function (layer) {
            var popup = null;
            var currentWidget = this;
            var layerName = "";
            var fieldInfos = [];

            layerName = layer.name;
            if (layer._outFields && (layer._outFields.length) && (layer._outFields[0] !== '*')) {
                var fields = layer.fields;
                array.forEach(layer._outFields, function (fieldName) {
                    var foundField = array.filter(fields, function (field) {
                        return (field.name === fieldName);
                    });
                    if (foundField.length > 0) {
                        fieldInfos.push({
                            fieldName: foundField[0].name,
                            label: foundField[0].alias,
                            visible: true
                        });
                    }
                });
                // from the fields layer
            } else if (layer.fields) {

                array.forEach(layer.fields, function (field) {
                    fieldInfos.push({
                        fieldName: field.name,
                        label: field.alias,
                        visible: true
                    });
                });
            }


            if (fieldInfos.length > 0) {
                popup = new PopupTemplate({
                    title: layerName,
                    fieldInfos: fieldInfos,
                    showAttachments: (layer.hasAttachments)
                });
            }
            return popup;
        },

        formatInfowindowContent: function (result, layer) {
            var popup = null;

            try {

                var isCustomizedInfoWindow;
                var identifyLayer;
                var currentWidget = this;

                var layerInfos = currentWidget.layers;
                var layers = [];

                //var layerName = "";
                var displayFieldName = "";
                var fieldInfos = [];
                var layreid;

                array.forEach(layerInfos, function (layerInfo) {
                    if (layerInfo.hasOwnProperty("infoWindowParameters"))
                    {
                        layreid = "layer" + result.layerId;
                        if (result.layerName == layerInfo.infoWindowParameters[eval('layreid')].name) {
                            if (layerInfo.infoWindowParameters.hasOwnProperty(layreid)) {
                                isCustomizedInfoWindow = true;
                                identifyLayer = layerInfo;
                            }
                        }
                    }

                });


                if (isCustomizedInfoWindow)
                {
                    if (result && result.feature) {
                        var attributes = identifyLayer.infoWindowParameters[eval('layreid')].infoFields;
                        //layerName = result.layerName;
                        displayFieldName = result.feature.attributes[result.displayFieldName];
                        if (attributes) {

                            for (var i = 0; i < attributes.length; i++) {
                                fieldInfos.push({
                                    fieldName: attributes[i],
                                    visible: true
                                });
                            }

                        }
                    }

                }
                else
                    {

                    if (result && result.feature) {
                        var attributes = result.feature.attributes;
                        //layerName = result.layerName;
                        displayFieldName = result.feature.attributes.layerName;
                        if (attributes) {
                            if (displayFieldName == "Hay Centres (Fodder Centres)") {
                                for (var propName in configOptions.HayCenterFields) {
                                    //for (var k = 0 ; k < configOptions.PlotFields.length; ++k) {
                                    if (!attributes.hasOwnProperty(propName))
                                        continue;
                                    attributes[configOptions.HayCenterFields[propName]] = attributes[propName];
                                    fieldInfos.push({
                                        fieldName: configOptions.HayCenterFields[propName],
                                        visible: true
                                    });
                                }
                            }
                            else {
                                for (var prop in attributes) {
                                    if (attributes.hasOwnProperty(prop)) {
                                        fieldInfos.push({
                                            fieldName: prop,
                                            visible: true
                                        });
                                    }
                                }
                            }
                            
                        }
                    }// from the outFields of the layer
                }
                if (fieldInfos.length > 0) {
                    popup = new PopupTemplate({
                        //title: layerName,
                        title: displayFieldName,
                        fieldInfos: fieldInfos,
                        // showAttachments: (layer.hasAttachments)
                    });
                }
            }
            catch (e) {
                console.log(e);
            }
            return popup;

        },
        ShowStreetMap: function () {
            try {
                var currentWidget = this;
                var point = currentWidget.map.extent.getCenter();
                var newPoint = webMercatorUtils.webMercatorToGeographic(point);

                var url = "https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=" + newPoint.y + "," + newPoint.x + "&heading=-45&pitch=38&fov=80";

                var center_left = (screen.width / 2) - (1100 / 2);
                var center_top = (screen.height / 2) - (600 / 2);
                googlemapWindow = window.open(url, '_blank', 'width=1100,height=600,menubar=yes,scrollbars=yes,left=' + center_left + ',top=' + center_top);

            }
            catch (e) {
                                console.log(e);
            }
        },

        ShowGoogleMap: function () {
            try {
                var currentWidget = this;
                var basemapVal = configOptions.googlebasemapVal;
                var point = currentWidget.map.extent.getCenter();
                var newPoint = webMercatorUtils.webMercatorToGeographic(point);

                if (basemapVal != null)
                    var url = "https://www.google.com/maps/@?api=1&map_action=map&center=" + newPoint.y + "," + newPoint.x + "&zoom=" + currentWidget.map.getZoom() + "&basemap=" + basemapVal;
                else
                    var url = "https://www.google.com/maps/@?api=1&map_action=map&center=" + newPoint.y + "," + newPoint.x + "&zoom=" + currentWidget.map.getZoom();

                var center_left = (screen.width / 2) - (1100 / 2);
                var center_top = (screen.height / 2) - (600 / 2);
                googlemapWindow = window.open(url, '_blank', 'width=1100,height=600,menubar=yes,scrollbars=yes,left=' + center_left + ',top=' + center_top);
            }
            catch (e) {
                               console.log(e);
            }
        },


        
        // connections/subscriptions will be cleaned up during the destroy() lifecycle phase
        destroy: function () {
            this.inherited(arguments);
        },

        // show widget
        show: function () {
            this.set("visible", true);
        },
        // hide widget
        hide: function () {
            this.set("visible", false);
        },
        /* ---------------- */
        /* Private Functions */
        /* ---------------- */
        _init: function () {
            var currentWidget = this;

        },
    });
    return Widget;
});