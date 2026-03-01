define([
    "dojo/dom",
     "dojo/_base/Color",
    "dojo/Evented",
    "dojo/_base/declare",
    "dojo/_base/lang",
    'dojo/topic',
    "dojo/has", // feature detection
    "esri/kernel", // esri namespace
    "dijit/_WidgetBase",
    "dijit/a11yclick", // Custom press, release, and click synthetic events which trigger on a left mouse click, touch, or space/enter keyup.
    "dijit/_TemplatedMixin",
    'dijit/_WidgetsInTemplateMixin',
    "dojo/on",
    "dojo/Deferred",
     "dojo/promise/all",
    "dojo/text!emap/SpatialReports/templates/SpatialReport.html", // template html
    "dojo/text!emap/SpatialReports/templates/SpatialReportResults.html", // template html
    "dojo/i18n!emap/SpatialReports/nls/strings", // localization
    "esri/tasks/GeometryService",
    "esri/tasks/LengthsParameters",
    'esri/toolbars/draw',
    'esri/symbols/SimpleMarkerSymbol',
    'esri/symbols/SimpleLineSymbol',
    'esri/symbols/SimpleFillSymbol',
    'esri/graphic',
    "esri/geometry/normalizeUtils",
    'dojo/_base/window',
    "esri/dijit/PopupTemplate",
    "esri/tasks/query",
    "esri/config",
    "esri/tasks/QueryTask", "esri/tasks/IdentifyTask", "esri/tasks/IdentifyParameters",
    "esri/InfoTemplate", 'dojo/_base/array', 'esri/layers/GraphicsLayer', "esri/tasks/geometry",
    'xstyle/css!../SpatialReports/css/SpatialReport.css'

],
function (
    dom,
    Color,
    Evented,
    declare,
    lang,
    topic,
    has, esriNS,
    _WidgetBase, a11yclick, _TemplatedMixin, _WidgetsInTemplateMixin,
    on,
    Deferred,all,
    dijitTemplate, SpatialSearchResultsTemplate, i18n,
    GeometryService,
    LengthsParameters,
    Draw,
    SimpleMarkerSymbol,
    SimpleLineSymbol,
    SimpleFillSymbol,
    Graphic,
    normalizeUtils,
    win, PopupTemplate, Query, esriConfig, QueryTask, IdentifyTask, IdentifyParameters, InfoTemplate, array, GraphicsLayer
) {
    var Widget = declare("emap.SpatialSearch", [_WidgetBase, _TemplatedMixin, _WidgetsInTemplateMixin], {
        widgetsInTemplate: true,
        // template HTML
        templateString: dijitTemplate,
        theme: "HomeButton",
        map: null,
        visible: true,
        drawToolbar: null,
        g_featureLayer: null,
        g_selectedParcels: null,
        g_selectedParcelsGraphicsLayerId: null,
        g_selectedParcelsGraphicsLayerId: null,
        SearchResultsWidget: null,
        g_gsvc: null,
        advsrch_OIDName: null,
        advsrch_aliasName: null,
        pointSymbol: null,
        polylineSymbol: null,
        polygonSymbol: null,
        gsvc: null,
        identifyTask: null,
        identifyParams: null,
        g_isBuffer: false,
        spatialGraphicsLayer: null,
        spatialLayerId: "_spatialLayer",
        /**
        * <summary>                                                                                             
        * Constructor function to initialize the class level variables.                                           
        * </summary>                                                                                               
        * <param name="options">options containing the values to initialzie the class level variables.</param>  
        * <param name="srcRefNode">Reference node to which the widget is attached to.</param>                                              
       */
        constructor: function (options, srcRefNode) {

            // mix in settings and defaults           
            options = options || {};
            lang.mixin(this, options); //update the properties

            // widget node
            this.domNode = srcRefNode;

            // store localized strings
            this._i18n = i18n;

            this.gsvc = new esri.tasks.GeometryService(configOptions.geometryService);

        },

        // bind listener for button to action
        postCreate: function () {
            try {
                this.inherited(arguments);

                var currentWidget = this;
               
                currentWidget.loadContractnos();
                currentWidget.loadAssettypes();
                currentWidget.createGraphicSymbols();
                $('.multiselect-ui.assetTypes').multiselect({
                    includeSelectAllOption: true,
                    numberDisplayed: 0,
                    nonSelectedText: 'Select Types',
                    enableFiltering: false,

                });

                $('.multiselect-ui.filedsSelect').multiselect({
                    includeSelectAllOption: true,
                    numberDisplayed: 0,
                    nonSelectedText: 'Select Fields',
                    enableFiltering: false,

                });

            }
            catch (e) {
                console.log(e);
            }
        },

        // start widget. called by user
        startup: function () {
            try {
                //
                var currentWidget = this;
                var graphicLayer = new GraphicsLayer();
                graphicLayer.id = currentWidget.spatialLayerId;
                currentWidget.spatialGraphicsLayer = currentWidget.map.addLayer(graphicLayer);
                //currentWidget.SearchResultsWidget = SpatialSearchResultsDijit({ map: currentWidget.map, spatialGraphicsLayer: currentWidget.spatialGraphicsLayer, nls: currentWidget._i18n }).placeAt(win.body());

                currentWidget.geometryService = new GeometryService("https://utility.arcgisonline.com/ArcGIS/rest/services/Geometry/GeometryServer");

                // map not defined
                if (!currentWidget.map) {
                    currentWidget.destroy();
                    console.log('SpatialReports::map required');
                }
                // when map is loaded
                if (currentWidget.map.loaded) {
                    currentWidget._init();
                } else {
                    on.once(currentWidget.map, "load", lang.hitch(this, function () {
                        currentWidget._init();
                    }));
                }
                

            }
            catch (e) {
                console.log(e);
            }
        },


        /* this method is used to load O & M Contract no's */
        loadContractnos: function () {

            var currentWidget = this;
            //Set the search text to the value in the box
            var queryTask, query;
            var mySelect = $('.contractno');
            var url = 'https://gis2.smartgeoapps.com/arcgis/rest/services/ADM/OM_Contract/MapServer/0';
          
            queryTask = new esri.tasks.QueryTask(url);

            query = new esri.tasks.Query();
            query.outFields = ["NAME"];
            query.returnGeometry = false;
           
            query.where = "1=1";

            queryTask.execute(query, function (results) {
                for(i=0;i<results.features.length;i++)
                {
                    
                    var name = results.features[i].attributes.NAME;
                    mySelect.append(
                       $('<option></option>').val(name).html(name)
                    );
                    

                }
            },
                     function (error) {
                         console.log(error);
                     });


        },



        /* this method is used to load Asset types*/
        loadAssettypes: function () {

            var currentWidget = this;
            //Set the search text to the value in the box
            var queryTask, query;
            var mySelect = $('.loadAssettypes');
            var url = 'https://gis2.smartgeoapps.com/arcgis/rest/services/ADM/MBZC_Roads/MapServer/1';

            queryTask = new esri.tasks.QueryTask(url);

            query = new esri.tasks.Query();
            query.outFields = ["CARRIAGEWAYTYPE"];
            query.returnGeometry = false;
            query.returnDistinctValues = true;
            query.where = "1=1";

            queryTask.execute(query, function (results) {
                for (i = 0; i < results.features.length; i++) {

                    var name = results.features[i].attributes.CARRIAGEWAYTYPE;
                    if(name!=" ")
                      mySelect.append(
                         $('<option></option>').val(name).html(name)
                      );
                }
            },
                     function (error) {
                         console.log(error);
                     });


        },


        /* this method is used to create the graphic sysbols for the map */
        createGraphicSymbols: function () {

            var currentWidget = this;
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
            currentWidget.pointSymbol = infoSymbol;
            currentWidget.polylineSymbol = new SimpleLineSymbol(SimpleLineSymbol.STYLE_SOLID, new Color([252, 13, 216]), 3);
            currentWidget.polygonSymbol = new SimpleFillSymbol(SimpleFillSymbol.STYLE_SOLID, new SimpleLineSymbol(SimpleLineSymbol.STYLE_SOLID, new Color([0, 204, 0]), 2), new Color([204, 255, 229, 0.40]));

        },

        /* this method is used to find search results using drop down values of Asset Inventory */
        loadSpatialSearch: function(){

            var currentWidget = this;
           // alert("");
            var table = $(".reportTable >tbody");
            table.empty();
            var queryTask, query;
           
            var contractNo = $('.contractno').val();
            var url = 'https://gis2.smartgeoapps.com/arcgis/rest/services/ADM/OM_Contract/MapServer/0';

            queryTask = new esri.tasks.QueryTask(url);

            query = new esri.tasks.Query();
            query.outFields = ["*"];
            query.returnGeometry = true;
           // query.returnDistinctValues = true;
            query.where = "NAME="+"'"+contractNo+"'";


            queryTask.execute(query, function (results) {
                currentWidget.loadfeatures(results.features[0].geometry);
                
            },
                     function (error) {
                         console.log(error);
                     });



        },

        /* this method is used to find search results using drop down values of Asset Inventory */
        loadfeatures: function (geometry) {

            var currentWidget = this;
            // alert("");
            var allResults = [];
            var querytaskList = [];
            var queryList = [];
            var queryTask, query;
            var polyLines=[];
            var assetType = $('.loadAssettypes').val();


            var url = 'https://gis2.smartgeoapps.com/arcgis/rest/services/ADM/MBZC_Roads/MapServer/1';
           for (i = 0; i < assetType.length; i++) {

                queryTask = new esri.tasks.QueryTask(url);

                query = new esri.tasks.Query();
                query.outFields = ["*"];
                query.returnGeometry = true;
                query.geometry = geometry;
                // query.returnDistinctValues = true;
                query.where = "CARRIAGEWAYTYPE=" + "'" + assetType[i] + "'";
                // query.where = "1=1";
                querytaskList.push(queryTask);
                queryList.push(query);
           }
            //queryTask.execute(query, function (results) {
            //    // console.log(results);
            //    for (j = 0; j < results.features.length; j++) {

            //        polyLines.push(results.features[j].geometry);
            //    }

            //    currentWidget.findLength(polyLines);
            //},
            //         function (error) {
            //             console.log(error);
            //         });
            var defTasks = dojo.map(querytaskList, function (task) {
                return new dojo.Deferred();
            }); //map each query task to a new dojo.Deferred

            var dlTasks = new dojo.DeferredList(defTasks); //And use all of these Deferreds in a DeferredList  
            dlTasks.then(function (queryResults) {
                var ln = queryResults.length;
                for (k = 0; k < ln; k++) {

                    allResults.push(queryResults[k][1]);
                }
                currentWidget.showResults(allResults);

                //allResults.push()
               // console.log(allResults);
            });
            
             

            for (i = 0; i < querytaskList.length; i++) { //Use 'for' instead of 'for...in' so you can sync tasks with defTasks  
                try {
                    querytaskList[i].execute(queryList[i], defTasks[i].callback, defTasks[i].errback); //Execute each task  
                } catch (e) {
                    console.log("Error caught");
                    
                    defTasks[i].errback(e); //If you get an error for any task, execute the errback  
                }
            }

           
        },

        showResults: function (allResults) {
            var currentWidget = this;
            var polyLines = [];
            for (i = 0; i < allResults.length; i++) {
                var results =allResults[i]
            for (j = 0; j < results.features.length; j++) {

                     polyLines.push(results.features[j].geometry);
                   }

                   currentWidget.findLength(polyLines);
              }

        },

        /* this method is used to find search results using drop down values of Asset Inventory */
        findLength: function (polyLines) {

            var currentWidget = this;
            // alert("");
            var sumofLengths=0;
            var lengthParams = new LengthsParameters();
            //lengthParams.calculationType = 'preserveShape';
            lengthParams.lengthUnit = GeometryService.UNIT_METER;
            lengthParams.geodesic = true;
            lengthParams.polylines = polyLines;
            currentWidget.geometryService.lengths(lengthParams, function (result) {
                //console.log(result.lengths);

                for (i = 0; i < result.lengths.length; i++)
                    sumofLengths += result.lengths[i];

                // console.log(sumofLengths);
                
                currentWidget.loadreportsTable(sumofLengths);              
                
            });

        },


        /* this method is used to find search results using drop down values of Asset Inventory */
        loadreportsTable: function (sumofLengths) {

            var currentWidget = this;
            // alert("");
            $('.tableSec').addClass('active');
            var assetType   = $('.loadAssettypes').val();
            var table = $(".reportTable >tbody");
            var tbody = '';
            tbody = tbody + '<tr><td>Mohamed Bin Zayed City</td><td>' + "'" + assetType + "'" + '</td><td>Meters</td><td>' + "'" + sumofLengths + "'" + '</td></tr>';
            table.append(tbody);
        },

        /**
         * <summary>                                                                                             
         * Locate the feature on the map which was selected by user.                                           
         * </summary> 
         * <param name="strAction">strAction cotains user clicked action i.e) Zoom or Identify</param>  
         * <param name="id">Unique id for identifying the feature.</param>
         */
        goToLocation: function (strAction, id) {
            var currentWidget = this;
            var features, feature, featureExtent, highlightSymbol, ptCentroid;
            try {
                //currentWidget.map.graphics.clear();
                var query = new Query();
                var queryTask = new QueryTask(currentWidget.advsrch_gFilteredLyrName);

                query.where = currentWidget.advsrch_OIDName + " = " + id.toString();
                // query.outSpatialReference = {wkid:}; //currentWidget.map.spatialReference;  //{ wkid: lngSpaRefWKID };
                query.returnGeometry = true;
                query.outFields = ["*"];
                queryTask.execute(query, function (results) {

                    features = results.features;
                    feature = features[0];



                    if (feature.geometry.type == "point" || feature.geometry.type == "multipoint") {
                        highlightSymbol = currentWidget.pointSymbol;
                        var point = feature.geometry;
                        ptCentroid = point;
                        var extent = new esri.geometry.Extent(point.x - 0.1, point.y - 0.1, point.x + 0.1, point.y + 0.1, point.SpatialReference);
                        featureExtent = extent.expand(3.0);
                    }
                    else if (feature.geometry.type == "line" || feature.geometry.type == "polyline") {
                        highlightSymbol = currentWidget.polylineSymbol;
                        featureExtent = feature.geometry.getExtent().expand(2);
                        var polyline = feature.geometry;
                        ptCentroid = polyline.getPoint(0, 0);
                    }
                    else {
                        highlightSymbol = currentWidget.polygonSymbol;
                        featureExtent = feature.geometry.getExtent().expand(2);

                        ptCentroid = feature.geometry.getCentroid();
                    }

                    currentWidget.spatialGraphicsLayer.add(new Graphic(feature.geometry, highlightSymbol));
                    // Raj: it is a Zoom Command zoom only otherwise identify and then zoom
                    if (strAction == "zoom") {
                        currentWidget.map.centerAndZoom(ptCentroid, 4); //Raj: latest api method to zoom center
                    }
                    else if (strAction == "identify") {
                        var infoTemplate = currentWidget.formatInfowindowContent(feature);

                        feature.setInfoTemplate(infoTemplate);

                        // InfoWindow expects an array of features from each deferred
                        // object that you pass. If the response from the task execution
                        // above is not an array of features, then you need to add a callback
                        // like the one above to post-process the response and return an
                        // array of features.
                        currentWidget.map.infoWindow.setFeatures([feature]);
                        currentWidget.map.infoWindow.setTitle(currentWidget._i18n.searchResultsTitle);
                        currentWidget.map.infoWindow.resize(350, 240);
                        currentWidget.map.infoWindow.show(ptCentroid);
                        currentWidget.map.centerAndZoom(ptCentroid, 4); // Raj: Zoom to center of the object
                    }
                    //currentWidget.map.centerand
                    currentWidget.SearchResultsWidget.showhidePanel($(currentWidget.SearchResultsWidget.pnlSearchResultsBody), $(currentWidget.SearchResultsWidget.SearchResultsWindowIcon));
                });

            }
            catch (e) {
                console.log(e);
            }
        },



        /**
         * <summary>                                                                                             
         * This function called when user click on identify symbol in search results.                                           
         * </summary> 
         * <param name="id">Unique id for identifying the feature.</param> 
         */
        identifyRow: function (id) {
            this.goToLocation("identify", id);
        },

        /**
         * <summary>                                                                                             
         * This function called when user click on Zoom symbol in search results.                                           
         * </summary> 
         * <param name="id">Unique id for identifying the feature.</param> 
         */
        zoomRow: function (id) {
            this.goToLocation("zoom", id);
        },

       
        /**
        * <summary>                                                                                             
        * This function for popup the result in infowindow.                                        
        * </summary> 
        * <param name="result">result contain the attributes for features.</param> 
        */
        formatInfowindowContent: function (result) {
            var popup = null;
            var currentWidget = this;
            //var layerName = result.layerName;
            var fieldInfos = [];

            //var layerName = result.layerName;
            if (result && result.attributes) {
                var attributes = result.attributes;
                if (attributes) {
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
            if (fieldInfos.length > 0) {
                popup = new PopupTemplate({
                    //title: "search results",
                    fieldInfos: fieldInfos,
                    //showAttachments: (layer.hasAttachments)
                });
            }

            return popup;

        },

        

        //##################################################################################################################
        // Dropdowns code
        //##################################################################################################################
        loadMapServices: function () {
            var currentWidget = this;

            dojo.map(currentWidget.map.layerIds, function (layerId) {

                var layer = currentWidget.map.getLayer(layerId);
                if (layer.url != configOptions.basemapUrlVector && layer.url != configOptions.basemapUrlSatelite) {
                    $(currentWidget.selectMapServ).append(new Option(layer.className, layer.url));
                }
            });
        },

        getLayerNames: function () {

            var currentWidget = this;
            var strMapServiceUrl = $(currentWidget.selectMapServ)[0].value;

            require(["esri/request"], function (esriRequest) {
                var mainLayersRequest, intI, optn, layerInfo;
                // 

                // Doing all fields empty
                currentWidget.cleardropdown($(currentWidget.selectLayer)[0]);
                currentWidget.cleardropdown($(currentWidget.selectField)[0]);


                if ($(currentWidget.selectMapServ).val() == "")
                    return;

                mainLayersRequest = esriRequest({
                    url: strMapServiceUrl,
                    content: { f: "json" },
                    handleAs: "json",
                    callbackParamName: "callback"
                });

                mainLayersRequest.then(function (response) {
                    var layerInfos = response;

                    for (intI = 0; intI < layerInfos.layers.length; intI++) {
                        //
                        var url = $(currentWidget.selectMapServ).val() + "/" + intI;

                        var requestHandle = esriRequest({
                            "url": url,
                            "content": {
                                "f": "json"
                            },
                            "callbackParamName": "callback"
                        });
                        requestHandle.then(function (response) {

                            if (response.geometryType != "") {
                                optn = document.createElement("OPTION");
                                optn.text = response.name;
                                optn.value = response.id;

                                //selectLayer.options.append(optn);
                                $(currentWidget.selectLayer).append(optn);

                            }

                        });


                    }

                    // Calling getFieldNames function user on changing layer
                    // selectLayer.onchange = function () { getFieldNames(selectLayer.value) };

                }, function (error) {
                    currentWidget.LogError("Error occurred while loading map layers into listbox:", "The application was unable to load the map layers. " + error.message, true);
                });
            });
        },

        getFieldNames: function () {
            try {
                var currentWidget = this;
                var layerval = $(currentWidget.selectLayer).val();
                require(["esri/request"], function (esriRequest) {

                    var layerurl, requestHandle;

                    // Doing empty all field values
                    currentWidget.cleardropdown($(currentWidget.selectField)[0]);


                    if (layerval == "")
                        return;

                    layerurl = $(currentWidget.selectMapServ).val() + "/" + layerval;

                    requestHandle = esri.request({
                        url: layerurl,
                        content: { f: "json" },
                        handleAs: "json",

                        callbackParamName: "callback"
                    });

                    requestHandle.then(function (response) {
                        var intJ, optn;
                        currentWidget.cleardropdown($(currentWidget.selectField)[0]);
                        if (response.hasOwnProperty("fields")) {
                            for (intJ = 0; intJ < response.fields.length; intJ++) {
                                optn = document.createElement("OPTION");
                                optn.text = response.fields[intJ].alias;
                                optn.value = response.fields[intJ].name;

                                if (response.fields[intJ].type == "esriFieldTypeOID") {
                                    currentWidget.advsrch_OIDName = response.fields[intJ].name;
                                    currentWidget.advsrch_aliasName = response.fields[intJ].alias;
                                }
                                if (response.fields[intJ].type != "esriFieldTypeGeometry")
                                    $(currentWidget.selectField).append(new Option(optn.text, optn.value));
                            }

                        }

                    });

                    //currentWidget.requestHandle.then(currentWidget.requestSucceeded, currentWidget.requestFailed);
                });
            }
            catch (e) {
                console.log(e);
            }
        },

       

      
      
        clearGraphics: function () {
            topic.publish('mapClickMode/setCurrent', 'SpatialSearch');
            var currentWidget = this;

            currentWidget.spatialGraphicsLayer.clear();
            currentWidget.map.infoWindow.hide();

            $(currentWidget.SearchResultsWidget.pnlSearchResults).hide();

            $(currentWidget.SearchResultsWidget.SearchResultsWindowIcon).removeClass("panel-collapsed");
            $(currentWidget.SearchResultsWidget.SearchResultsWindowIcon).parents('.panel').find('.panel-body').slideDown();
            $(currentWidget.SearchResultsWidget.SearchResultsWindowIcon).find('img').attr("src", "img/arrow_down.png");
            $(currentWidget.SearchResultsWidget.pnlSearchResults).css("width", "300px");
            $(currentWidget.pdistance).val("20");
            $(currentWidget.punit).prop("selectedIndex", 2);
            currentWidget.drawToolbar.deactivate();

            $(currentWidget.imgPoint).removeClass("tool-select-btn");
            $(currentWidget.imgPolygon).removeClass("tool-select-btn");
            $(currentWidget.imgPolyline).removeClass("tool-select-btn");
            $(currentWidget.imgPointBuffer).removeClass("tool-select-btn");
            $(currentWidget.imgPolygonBuffer).removeClass("tool-select-btn");
        },

        makeZoomButton: function (id) {
            //set the feature 'id' as the alt value for the image so that it can be used to query below
            var zBtn = "<div data-dojo-type='dijit/form/Button'><img src='../images/zoom.png' alt='" + id + "'";
            zBtn = zBtn + "title='Zoom' width='18' height='18'></div>";
            return zBtn;
        },

        makeIdentifyButton: function (id) {
            //set the feature 'id' as the alt value for the image so that it can be used to query below
            var zBtn = "<div data-dojo-type='dijit/form/Button'><img src='../images/identify.png' alt='" + id + "'";
            zBtn = zBtn + "title='Identify' width='18' height='18'></div>";

            return zBtn;
        },

      

        doSpatialFind: function (geometry) {

            var currentWidget = this;
            try {
                "use strict";

                //Set the search text to the value in the box
                var queryTask, query, strWehere, layerId;

                $(this).addClass("wait");

                // Validating for conditions before search
                currentWidget.validateRequiredFields();

                // Clearing all existing records from grid              
                $(currentWidget.SearchResultsWidget.ResultsGrid).empty();



                //initialize query task
                layerId = $(currentWidget.selectLayer).val(); //dojo.byId("selectLayer").value;               
                var url = $(currentWidget.selectMapServ).val() + "/" + layerId;
                console.log(url);
                queryTask = new esri.tasks.QueryTask(url);


                //Define query parameters
                query = new esri.tasks.Query();
                query.outFields = ["*"];
                query.returnGeometry = true;
                query.geometry = geometry;
                query.where = "";

                queryTask.execute(query, function (results) {
                    //$(currentWidget.SearchResultsWidget.pnlSearchResults).hide();

                    //currentWidget.showSpatialResults(results)
                },
                         function (error) {
                             console.log(error);
                         });

            } catch (e) {
                currentWidget.LogError("Error occurred while searching features by attributes:", e, true);
            }
        },
        //Dashboard functionalities
        getFacilitySpatialData: function (evt) {
            var currentWidget = this;
            topic.subscribe('mapClickMode/clearSpatialGraphic', lang.hitch(this, function (SpatialGraphicData) {
                currentWidget.spatialGraphicsLayer.clear();

            }));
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
            app.qClinics.geometry = app.qCustomers.geometry = app.qFarmers.geometry = app.qHaycenter.geometry = evt;
            var clinics = app.qtClinics.execute(app.qClinics);
            var customers = app.qtCustomers.execute(app.qCustomers);
            var farmers = app.qtFarmers.execute(app.qFarmers);
            var haycenters = app.qtHaycenter.execute(app.qHaycenter);

            var promises = all([clinics, customers, farmers, haycenters]);
            
            promises.then(function (spatialQryResult) {
                // This is called when the promise resolves
                currentWidget.handleSpatialQueryResults(spatialQryResult);
            }, function (error) {
                // This function is called when the promise is rejected
                console.error(error +"Dashboard Spatial Query Error");  // Logs the error message
            });

            promises.then();
        },
        handleSpatialQueryResults: function (results) {
            var currentWidget = this;
            var chartData = [results[0].features.length, results[0].features.length, results[1].features.length, results[2].features.length, results[3].features.length];
            var ChartData = [
            { value: results[0].features.length, color: 'rgba(52,152,219,1)', title: 'Clinics' },
            { value: results[1].features.length, color: 'rgba(46,204,113,1)', title: 'Customer Service' },
            { value: results[2].features.length, color: 'rgba(155,89,182,1)', title: 'Farmer Service' },
            { value: results[3].features.length, color: 'rgba(241,196,15,1)', title: 'Hay Centers' }, ];
            ChartOptions = { decimalSeparator: ".", thousandSeparator: ",", spaceLeft: 12, spaceRight: 12, spaceTop: 12, spaceBottom: 12, scaleLabel: "<%=value+''%>", yAxisMinimumInterval: 'none', scaleShowLabels: true, scaleShowLine: true, scaleLineStyle: "solid", scaleLineWidth: 1, scaleLineColor: "rgba(0,0,0,0.6)", scaleOverlay: false, scaleOverride: false, scaleSteps: 10, scaleStepWidth: 10, scaleStartValue: 0, inGraphDataShow: true, inGraphDataTmpl: '<%=v2%>', inGraphDataFontFamily: "'Open Sans'", inGraphDataFontStyle: "normal bold", inGraphDataFontColor: "rgba(5,5,5,0.84)", inGraphDataFontSize: 14, inGraphDataPaddingX: 0, inGraphDataPaddingY: -5, inGraphDataAlign: "center", inGraphDataVAlign: "middle", inGraphDataXPosition: 2, inGraphDataYPosition: 3, inGraphDataAnglePosition: 2, inGraphDataRadiusPosition: 2, inGraphDataRotate: 0, inGraphDataPaddingAngle: 0, inGraphDataPaddingRadius: 19, inGraphDataBorders: false, inGraphDataBordersXSpace: 1, inGraphDataBordersYSpace: 1, inGraphDataBordersWidth: 1, inGraphDataBordersStyle: "solid", inGraphDataBordersColor: "rgba(0,0,0,1)", legend: true, maxLegendCols: 1, legendBlockSize: 18, legendFillColor: 'rgba(255,255,255,0.00)', legendColorIndicatorStrokeWidth: 1, legendPosX: 4, legendPosY: -2, legendXPadding: 0, legendYPadding: 0, legendBorders: false, legendBordersWidth: 1, legendBordersStyle: "solid", legendBordersColors: "rgba(102,102,102,1)", legendBordersSpaceBefore: 5, legendBordersSpaceLeft: 5, legendBordersSpaceRight: 5, legendBordersSpaceAfter: 5, legendSpaceBeforeText: 5, legendSpaceLeftText: 5, legendSpaceRightText: 5, legendSpaceAfterText: 5, legendSpaceBetweenBoxAndText: 5, legendSpaceBetweenTextHorizontal: 10, legendSpaceBetweenTextVertical: 12, legendFontFamily: "Open Sans", legendFontStyle: "normal normal", legendFontColor: "rgba(255,255,255,1.00)", legendFontSize: 12, showYAxisMin: false, rotateLabels: "smart", xAxisBottom: true, yAxisLeft: true, yAxisRight: false, scaleFontFamily: "Open Sans", scaleFontStyle: "normal normal", scaleFontColor: "rgba(0,0,0,1)", scaleFontSize: 12, pointLabelFontFamily: "'Open Sans'", pointLabelFontStyle: "normal normal", pointLabelFontColor: "rgba(102,102,102,1)", pointLabelFontSize: 12, angleShowLineOut: true, angleLineStyle: "solid", angleLineWidth: 1, angleLineColor: "rgba(0,0,0,0.1)", percentageInnerCutout: 50, scaleShowGridLines: true, scaleGridLineStyle: "solid", scaleGridLineWidth: 1, scaleGridLineColor: "rgba(0,0,0,0.1)", scaleXGridLinesStep: 1, scaleYGridLinesStep: 3, segmentShowStroke: true, segmentStrokeStyle: "solid", segmentStrokeWidth: 2, segmentStrokeColor: "rgba(255,255,255,1.00)", datasetStroke: true, datasetFill: true, datasetStrokeStyle: "solid", datasetStrokeWidth: 2, bezierCurve: true, bezierCurveTension: 0.4, pointDotStrokeStyle: "solid", pointDotStrokeWidth: 1, pointDotRadius: 3, pointDot: true, scaleTickSizeBottom: 5, scaleTickSizeTop: 5, scaleTickSizeLeft: 5, scaleTickSizeRight: 5, barShowStroke: false, barBorderRadius: 0, barStrokeStyle: "solid", barStrokeWidth: 1, barValueSpacing: 15, barDatasetSpacing: 0, scaleShowLabelBackdrop: true, scaleBackdropColor: 'rgba(255,255,255,0.75)', scaleBackdropPaddingX: 2, scaleBackdropPaddingY: 2, animation: true };
            currentWidget.DrawTheChart(ChartData, ChartOptions, "chart-01", "Pie");
            $('.clinics').text(results[0].features.length);
            $('.cusService').text(results[1].features.length);
            $('.farService').text(results[2].features.length);
            $('.hayCenter').text(results[3].features.length);
            currentWidget.staffSummaryReport(results);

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

    // Search Bar result dijit
    var SpatialSearchResultsDijit = declare("emap.SpatialSearchResults", [_WidgetBase, _TemplatedMixin, _WidgetsInTemplateMixin], {
        widgetsInTemplate: true,
        templateString: SpatialSearchResultsTemplate,
        url: null,
        exportData: null,
        map: null,
        spatialGraphicsLayer: null,
        nls: null,
        constructor: function (options) {
            lang.mixin(this, options);
        },
        postCreate: function () {
            this.inherited(arguments);
        },
        _btnCloseSpatialSearchResultsClick: function () {
            topic.publish('mapClickMode/setCurrent', 'SpatialSearch');
            var currentWidget = this;

            //currentWidget.map.graphics.clear();

            $(currentWidget.pnlSearchResults).animate({ "opacity": "hide", top: "45" }, 500);
            currentWidget.spatialGraphicsLayer.clear();
            currentWidget.map.infoWindow.hide();

        },
        _SearchResultsWindowIconClick: function (e) {
            try {
                var currentWidget = this;
                var $WindowIcon = $(currentWidget.SearchResultsWindowIcon);

                if (!$WindowIcon.hasClass('panel-collapsed')) {
                    $WindowIcon.parents('.panel').find('.panel-body').slideUp();
                    $WindowIcon.addClass('panel-collapsed');
                    $WindowIcon.find('img').attr("src", "img/arrow_up.png");
                    $(currentWidget.pnlSearchResults).css("width", "200px");
                } else {
                    $WindowIcon.parents('.panel').find('.panel-body').slideDown();
                    $WindowIcon.removeClass('panel-collapsed');
                    $WindowIcon.find('img').attr("src", "img/arrow_down.png");
                    $(currentWidget.pnlSearchResults).css("width", "300px");
                }
            }
            catch (e) {
                console.log(e);
            }
        },
        showhidePanel: function (panel, span) {
            try {
                var currentWidget = this;
                panel.slideUp();
                var $this = span;
                if (!$this.hasClass('panel-collapsed')) {
                    $this.addClass('panel-collapsed');
                    $this.find('img').attr("src", "img/arrow_up.png");
                    $(currentWidget.pnlSearchResults)[0].style.width = "200px";
                }
                else {
                    $this.removeClass('panel-collapsed');
                    $this.find('img').attr("src", "img/arrow_down.png");
                    $(currentWidget.pnlSearchResults)[0].style.width = "300px";
                }
            }
            catch (e) {
                console.log(e);
            }
        },
        downloadResults: function () {

            try {

                var currentWidget = this;
                var strData = currentWidget.exportData;

                strData = strData.replace(/'/g, "\\'");

                //make filename unique by acppending timestamp.
                var now = new Date;
                var utc_timestamp = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate(),
                  now.getHours(), now.getMinutes(), now.getSeconds(), now.getMilliseconds());
                console.log("utc_timestamp: " + utc_timestamp);
                var strFilename = "SearchResults" + utc_timestamp + ".csv";
                var webserviceUrl = "";
                var downloadfileurl = "";

                if (window.location.hostname == "localhost") {
                    webserviceUrl = "../../../../services/eMapServices.asmx/writeDataToCSV";
                    //webserviceUrl = "../../../../services/emapCSV.aspx";
                    downloadfileurl = "../../../../TempUserFiles/" + strFilename
                }
                else {
                    webserviceUrl = "../../../../adfcawebservices/services/eMapServices.asmx/writeDataToCSV";
                    downloadfileurl = "../../../../adfcawebservices/TempUserFiles/" + strFilename

                }

                //strData = currentWidget.Data;
                $.ajax({
                    type: "POST",
                    url: webserviceUrl,
                    data: "{strFileName:'" + strFilename + "',strData:'" + strData + "'}", // the data in form-encoded format, ie as it would appear on a querystring
                    contentType: "application/json; charset=utf-8",
                    dataType: "json",
                    success: function (response) {

                        if (response) {
                            strFilePath = response.d;
                            console.log(response);
                            console.log(downloadfileurl);
                            //alert("new file" + strFilePath);
                            //alert(downloadfileurl);
                            //window.open(downloadfileurl, "_new");
                            //currentWidget.showgrowlMessage("Data Exported  successfully." + downloadfileurl, "success");
                            var link = document.createElement("a");
                            //link.download = "excel Export";
                            link.href = downloadfileurl;
                            link.click();
                            jAlert(currentWidget.nls.DownloadMsg, currentWidget.nls.ModuleNameLabel);
                            // jAlert('Data Exported  successfully', 'SpatialSearch');
                        }
                        // alert("success");

                    },
                    error: function (response) {

                        alert(response.status + " " + response.statusText);
                    }
                });

                //var currentWidget = this;
                ////make filename unique by acppending timestamp.
                //var now = new Date;
                //var utc_timestamp = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate(),
                //  now.getHours(), now.getMinutes(), now.getSeconds(), now.getMilliseconds());

                //var textToWrite = currentWidget.exportData;
                ////alert(textToWrite);

                //var textFileAsBlob = new Blob([textToWrite], { type: 'text/csv;charset=windows-1252;' });
                //var fileNameToSaveAs = "SearchResults" + utc_timestamp + ".csv";

                //var downloadLink = document.createElement("a");
                //downloadLink.download = fileNameToSaveAs;
                //downloadLink.innerHTML = "Download File";


                //var browserName = navigator.appName;
                //var Browser;
                //Browser = navigator.userAgent;


                //if (browserName == "Microsoft Internet Explorer" || Browser.indexOf("Trident") != -1) {
                //    window.navigator.msSaveBlob(textFileAsBlob, fileNameToSaveAs);
                //}
                //else {
                //    var downloadLink = document.createElement("a");
                //    downloadLink.download = fileNameToSaveAs;
                //    downloadLink.innerHTML = "Download File";
                //    if (window.webkitURL != null) {
                //        // Chrome allows the link to be clicked
                //        // without actually adding it to the DOM.
                //        downloadLink.href = window.webkitURL.createObjectURL(textFileAsBlob);
                //    }
                //    else {
                //        // Firefox requires the link to be added to the DOM
                //        // before it can be clicked.
                //        downloadLink.href = window.URL.createObjectURL(textFileAsBlob);
                //        downloadLink.onclick = this.destroyClickedElement;
                //        downloadLink.style.display = "none";
                //        document.body.appendChild(downloadLink);
                //    }

                //    downloadLink.click();
                //}

            }
            catch (e) {
                console.log(e);
            }



        },


    });
    return Widget;
});