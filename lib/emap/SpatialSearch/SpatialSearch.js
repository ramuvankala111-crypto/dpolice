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
    "dojo/text!emap/SpatialSearch/templates/SpatialSearch.html", // template html
    "dojo/text!emap/SpatialSearch/templates/SpatialSearchResults.html", // template html
    "dojo/i18n!emap/SpatialSearch/nls/strings", // localization
    'esri/toolbars/draw',
    'esri/symbols/SimpleMarkerSymbol',
    'esri/symbols/SimpleLineSymbol',
    'esri/symbols/SimpleFillSymbol',
    'esri/graphic',
    "esri/geometry/normalizeUtils",
    "esri/geometry/webMercatorUtils",
    'dojo/_base/window',
    "esri/dijit/PopupTemplate",    
    "esri/tasks/query",
    "esri/geometry/Point",
    "esri/config",
    "esri/tasks/QueryTask", "esri/tasks/IdentifyTask", "esri/tasks/IdentifyParameters",
    "esri/InfoTemplate", 'dojo/_base/array', 'esri/layers/GraphicsLayer', "esri/tasks/geometry",
    'xstyle/css!../SpatialSearch/css/SpatialSearch.css'
   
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
    Deferred,
    dijitTemplate,SpatialSearchResultsTemplate, i18n,Draw,
    SimpleMarkerSymbol,
    SimpleLineSymbol,
    SimpleFillSymbol,
    Graphic,
    normalizeUtils,
    webMercatorUtils,
    win, PopupTemplate, Query,Point, esriConfig, QueryTask, IdentifyTask, IdentifyParameters, InfoTemplate, array, GraphicsLayer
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
        SearchResultsWidget:null,
        g_gsvc: null,
        advsrch_OIDName: null,
        advsrch_aliasName: null,
        pointSymbol: null,
        polylineSymbol: null,
        polygonSymbol: null,
        gsvc: null,
        isIdentify:false,
        identifyTask:null, 
        identifyParams:null,
        g_isBuffer: false,
        spatialGraphicsLayer: null,
        spatialLayerId: "_spatialLayer",
        SelectedItem: null,
        selectedItemFields:[],
        /**
        * <summary>                                                                                             
        * Constructor function to initialize the class level variables.                                           
        * </summary>                                                                                               
        * <param name="options">options containing the values to initialzie the class level variables.</param>  
        * <param name="srcRefNode">Reference node to which the widget is attached to.</param>                                              
       */
        constructor: function (options, srcRefNode) {
            try {

            

            // mix in settings and defaults           
            options = options || {};
            lang.mixin(this, options); //update the properties

            // widget node
            this.domNode = srcRefNode;

            // store localized strings
            this._i18n = i18n;
      
            this.gsvc = new esri.tasks.GeometryService(configOptions.geometryService);
            } catch (e) {
                Console.log(e);

            }

        },
        findNearestPoliceVehicles:function()
        {
            var currentWidget = this;
            currentWidget.SelectedItem = "https://gis2.smartgeoapps.com/arcgis/rest/services/DubaiPolice/PoliceCars/MapServer/0";
            currentWidget.selectedItemFields = ["Descreption", "Car_Number", "Juridiction", "Send_Location", "Status"];
            currentWidget.advsrch_OIDName = "OBJECTID";
         
            $(currentWidget.radPV).removeClass("fa-circle-o").addClass("fa-dot-circle-o");
            $(currentWidget.radIncidents).addClass("fa-circle-o").removeClass("fa-dot-circle-o");
            $(currentWidget.radCameras).addClass("fa-circle-o").removeClass("fa-dot-circle-o");
            $(currentWidget.radDrones).addClass("fa-circle-o").removeClass("fa-dot-circle-o");

        },
        findNearestIncidents:function()
        {
            var currentWidget = this;
            currentWidget.SelectedItem = "https://gis2.smartgeoapps.com/arcgis/rest/services/DubaiPolice/Incident/MapServer/0";
            currentWidget.selectedItemFields = ["Incident_ID", "Incident_Type", "Incident_Date", "Juridiction", "Nearest_Patrol",  "Status", "Time"];
            currentWidget.advsrch_OIDName = "OBJECTID";
            $(currentWidget.radIncidents).removeClass("fa-circle-o").addClass("fa-dot-circle-o");
            $(currentWidget.radPV).addClass("fa-circle-o").removeClass("fa-dot-circle-o");
            $(currentWidget.radCameras).addClass("fa-circle-o").removeClass("fa-dot-circle-o");
            $(currentWidget.radDrones).addClass("fa-circle-o").removeClass("fa-dot-circle-o");
        },
        findNearestPoliceCameras:function()
        {
            var currentWidget = this;
            currentWidget.SelectedItem = "https://gis2.smartgeoapps.com/arcgis/rest/services/DubaiPolice/Camera/MapServer/0";
            currentWidget.advsrch_OIDName = "OBJECTID";
            currentWidget.selectedItemFields = ["ID", "Status"];
            $(currentWidget.radCameras).removeClass("fa-circle-o").addClass("fa-dot-circle-o");
            $(currentWidget.radIncidents).addClass("fa-circle-o").removeClass("fa-dot-circle-o");
            $(currentWidget.radPV).addClass("fa-circle-o").removeClass("fa-dot-circle-o");
            $(currentWidget.radDrones).addClass("fa-circle-o").removeClass("fa-dot-circle-o");
        },
        findNearestPolicedrones:function()
        {
            var currentWidget = this;
            currentWidget.SelectedItem = "https://gis2.smartgeoapps.com/arcgis/rest/services/DubaiPolice/Drones/MapServer/0";
            currentWidget.advsrch_OIDName = "OBJECTID";
            currentWidget.selectedItemFields = ["ID"];
            $(currentWidget.radDrones).removeClass("fa-circle-o").addClass("fa-dot-circle-o");
            $(currentWidget.radIncidents).addClass("fa-circle-o").removeClass("fa-dot-circle-o");
            $(currentWidget.radCameras).addClass("fa-circle-o").removeClass("fa-dot-circle-o");
            $(currentWidget.radPV).addClass("fa-circle-o").removeClass("fa-dot-circle-o");
        },

        // bind listener for button to action
        postCreate: function () {
            try{
                this.inherited(arguments);
              
                var currentWidget = this;

                this.drawToolbar = new Draw(currentWidget.map, { showTooltips: true });              
                this.drawToolbar.on('draw-end', lang.hitch(this, 'onDrawToolbarDrawEnd'));              
                currentWidget.createGraphicSymbols();
                topic.subscribe('mapClickMode/setCurrent', lang.hitch(this, function (mode) {

                    currentWidget.CurrentMapCommand = mode;
                    if (currentWidget.CurrentMapCommand != "SpatialSearch") {
                        currentWidget.drawToolbar.deactivate();
                        currentWidget.isIdentify = false;
                    }
                }));
                topic.subscribe('LayerControl/layer-add', lang.hitch(this, function (layer) {
                 
                    $(currentWidget.selectMapServ).append(new Option(layer.title, layer.layer._url.path));
                }));

                topic.subscribe('LayerControl/RemoveLayer', lang.hitch(this, function (layer) {                                      
                    $(currentWidget.selectMapServ).find("option[value='" + layer._url.path + "']").remove();
                }));

                topic.subscribe('LayerControl/ReLoad', lang.hitch(this, function (LayerControlData) {

                    currentWidget.cleardropdown($(currentWidget.selectMapServ)[0]);
                    for (var i = 0; i < LayerControlData.operationalLayers.length; i++) {
                        $(currentWidget.selectMapServ).append(new Option(LayerControlData.operationalLayers[i].title, LayerControlData.operationalLayers[i].url));
                    }
                    $(currentWidget.selectMapServ).sortable = true;
                }));

                $(currentWidget.pdistance).on("keypress keyup blur", function (e) {
                    if (e.which != 8 && e.which != 0 && (e.which < 48 || e.which > 57)) {                        
                        return false;
                    }

                });

            }
            catch(e)
            {
                console.log(e);
            }
        },

        /* this method is used to create the graphic sysbols for the map */
        createGraphicSymbols: function () {
        
            var currentWidget = this;
            var infoSymbol = new esri.symbol.PictureMarkerSymbol({
                "angle": 0,
                "xoffset": 0,
                "yoffset": 12,
                "type": "esriPMS",
                "url": "~/../images/pin.gif",
                "contentType": "image/png",
                "width": 24,
                "height": 24
            });
            currentWidget.pointSymbol = infoSymbol;
            currentWidget.polylineSymbol = new SimpleLineSymbol(SimpleLineSymbol.STYLE_SOLID, new Color([252, 13, 216]), 3);                
            currentWidget.polygonSymbol = new SimpleFillSymbol(SimpleFillSymbol.STYLE_SOLID, new SimpleLineSymbol(SimpleLineSymbol.STYLE_SOLID, new Color([0, 204, 0]), 2), new Color([204, 255, 229, 0.40]));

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
            var ZoomSize = configOptions.widgets.spatialSearch.SpatialZoom;
            
            var features, feature, featureExtent, highlightSymbol, ptCentroid;
            try {
                //currentWidget.map.graphics.clear();
                var query = new Query();
                var queryTask = new QueryTask(currentWidget.SelectedItem);
            
                query.where = currentWidget.advsrch_OIDName + " = " + id.toString();           
                query.outSpatialReference = currentWidget.map.spatialReference;               
                query.returnGeometry = true;
                query.outFields = ["*"];
                queryTask.execute(query, function (results) {

                    features = results.features;
                    feature = features[0];

                  

                    if (feature.geometry.type == "point" || feature.geometry.type == "multipoint") {
                        highlightSymbol = currentWidget.pointSymbol;
                        var point = feature.geometry;
                        ptCentroid = point;
                       //var result;
                       // if (webMercatorUtils.canProject(point, currentWidget.map)) {
                       //     result = webMercatorUtils.project(point, currentWidget.map);
                       // }
                     
                       var extent = new esri.geometry.Extent(point.x - 0.1, point.y - 0.1, point.x + 0.1, point.y + 0.1, point.SpatialReference);
                       featureExtent = extent.expand(3.0);
                       // featureExtent = feature.geometry.getExtent().expand(2);
                       // ptCentroid = result;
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
                        //currentWidget.map.centerAndZoom(ptCentroid, 4); //Raj: latest api method to zoom center
                        currentWidget.map.centerAndZoom(ptCentroid, ZoomSize);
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
                        currentWidget.map.centerAndZoom(ptCentroid, ZoomSize);
                        //currentWidget.map.centerAndZoom(ptCentroid, 4); // Raj: Zoom to center of the object
                        //currentWidget.map.centerAndZoom(point1, 4);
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
         * It show and hide the pannel.                                           
         * </summary> 
         * <param name="panel">Panel contains panel id information.</param> 
         * <param name="span">Span contains searchwindow icon information.</param> 
         */
        showhidePanel: function (panel, span) {
            try {
                panel.slideUp();
                var $this = span;
                if (!$this.hasClass('panel-collapsed')) {
                    $this.addClass('panel-collapsed');
                    $this.find('i').removeClass('glyphicon-chevron-up').addClass('glyphicon-chevron-down');
                }
                else {

                    $this.removeClass('panel-collapsed');
                    $this.find('i').removeClass('glyphicon-chevron-down').addClass('glyphicon-chevron-up');
                }
            }
            catch (e) {
                console.log(e);
            }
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

        // start widget. called by user
        startup: function () {
            try {
                //
                var currentWidget = this;
                var graphicLayer = new GraphicsLayer();
                graphicLayer.id = currentWidget.spatialLayerId;
                currentWidget.spatialGraphicsLayer = currentWidget.map.addLayer(graphicLayer);
                currentWidget.SearchResultsWidget = SpatialSearchResultsDijit({ map: currentWidget.map, spatialGraphicsLayer: currentWidget.spatialGraphicsLayer,nls:currentWidget._i18n }).placeAt(win.body());

                $(currentWidget.SearchResultsWidget.pnlSearchResults).hide();
                // map not defined
                if (!currentWidget.map) {
                    currentWidget.destroy();
                    console.log('SpatialQuery::map required');
                }
                // when map is loaded
                if (currentWidget.map.loaded) {
                    currentWidget._init();
                } else {
                    on.once(currentWidget.map, "load", lang.hitch(this, function () {
                        currentWidget._init();
                    }));
                }
                currentWidget.loadMapServices();
                currentWidget.showhide();
                //require(["dojo/dnd/Moveable"],
                // function (Moveable) {
                //     var dnd = new Moveable(currentWidget.SearchResultsWidget.domNode, { skip: true, handle: currentWidget.SearchResultsWidget.SearchResultsWindowHeader });
                // });
               
            }
            catch (e) {
                console.log(e);
            }
        },

        //##################################################################################################################
        // Dropdowns code
        //##################################################################################################################
        loadMapServices: function () {
            var currentWidget = this;

            dojo.map(currentWidget.map.layerIds, function (layerId) {

                var layer = currentWidget.map.getLayer(layerId);
                if (layer.url != configOptions.basemapUrlVector && layer.url != configOptions.basemapUrlSatelite && layer.url != configOptions.basemapUrlNOC) {
                   
                      $(currentWidget.selectMapServ).append(new Option(layer.className, layer.url));
                }
            });

         
        },
 
        getLayerNames: function () {

            topic.publish("coordinates/Activated");
            var arrVals = [];
            var currentWidget = this;
            var strMapServiceUrl = $(currentWidget.selectMapServ)[0].value;

            require(["esri/request"], function (esriRequest) {
                var mainLayersRequest, intI, optn, layerInfo;

                //clear previous selected values 
                $(currentWidget.selectLayer).select2('data', null);
                $(currentWidget.selectField).select2('data', null);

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
                    var layers = layerInfos.layers;                    
  
                    var arrLayersData = new Array(layers.length);
                    for (var i = 0; i < layers.length; i++) {
                        arrLayersData[i] = new Array(2);
                    }
                  
                    for (intI = 0; intI < layers.length; intI++) {
                        arrLayersData[intI][0] = layers[intI].name;
                        arrLayersData[intI][1] = layers[intI].id;
                    }
                    arrLayersData.sort(sortLayersData);

                    //To sort the array of LayersData
                    function sortLayersData(a, b) {
                        if (a[0] === b[0]) {
                            return 0;
                        }
                        else {
                            return (a[0] < b[0]) ? -1 : 1;
                        }
                    }

                    for (intI = 0; intI < arrLayersData.length; intI++) {
                        if (response.geometryType != "") {
                            optn = document.createElement("OPTION");
                            optn.text = arrLayersData[intI][0];
                            optn.value = arrLayersData[intI][1];

                            $(currentWidget.selectLayer).append(optn);
                        }
                    }
                

                }, function (error) {
                    currentWidget.LogError("Error occurred while loading map layers into listbox:", "The application was unable to load the map layers. " + error.message, true);
                });
            });


                /*
                mainLayersRequest.then(function (response) {
                    var layerInfos = response;

                    console.log(layerInfos);
                  //  response.layers.sortable = true;

                    var layers = layerInfos.layers;
                    layers.sort();

                    console.log(layers);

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

                            response.sortable = true;
                            if (response.geometryType != "") {
                                optn = document.createElement("OPTION");
                                optn.text = response.name;
                                optn.value = response.id;
                                
                               
                                
                                $(currentWidget.selectLayer).append(optn);
 
                            }
                        });
                    }
  

                    
                }, function (error) {
                    currentWidget.LogError("Error occurred while loading map layers into listbox:", "The application was unable to load the map layers. " + error.message, true);
                });
            });
            */
            
        },

          getFieldNames: function () {
            try {
                var currentWidget = this;
                var layerval = $(currentWidget.selectLayer).val();
                require(["esri/request"], function (esriRequest) {

                    var layerurl, requestHandle;
                    //clear previous selected values 
                    $(currentWidget.selectField).select2('data', null);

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
                        var FieldInfos = response;
                        var Fields = FieldInfos.fields;

                        var arrFieldsData = new Array(Fields.length);
                        for (var i = 0; i < Fields.length; i++) {
                            arrFieldsData[i] = new Array(2);
                        }

                        for (intI = 0; intI < Fields.length; intI++) {
                            arrFieldsData[intI][0] = Fields[intI].alias;
                            arrFieldsData[intI][1] = Fields[intI].name;
                        }

                        arrFieldsData.sort(sortFieldsData);

                        //To sort the array of FieldsData
                        function sortFieldsData(a, b) {
                            if (a[0] === b[0]) {
                                return 0;
                            }
                            else {
                                return (a[0] < b[0]) ? -1 : 1;
                            }
                        }
                        if (FieldInfos.hasOwnProperty("fields")) {
                            for (intI = 0; intI < arrFieldsData.length; intI++) {
                            optn = document.createElement("OPTION");
                            optn.text = arrFieldsData[intI][0];
                            optn.value = arrFieldsData[intI][1];

                            if (FieldInfos.fields[intI].type == "esriFieldTypeOID") {
                                currentWidget.advsrch_OIDName = FieldInfos.fields[intI].name;
                                currentWidget.advsrch_aliasName = FieldInfos.fields[intI].alias;
                            }
                            if (FieldInfos.fields[intI].type != "esriFieldTypeGeometry")
                                $(currentWidget.selectField).append(new Option(optn.text, optn.value));
                        }
                        }

                     
                       
                    });

                    
                });
                $(currentWidget.selectField).sortable = true;
            }
            catch (e) {
                console.log(e);
            }
        },


  
        cleardropdown: function (ddl) {

            var optn, intI;
            if (ddl.options.length > 0) {
                for (intI = ddl.options.length - 1; intI >= 0; intI--) {
                    ddl.remove(intI);
                } //s           
                optn = document.createElement("OPTION");
                optn.text = optn.value = "";
                ddl.options.add(optn);
            }
        },

        //This function for validating each form control
        validateRequiredFields:function()
        {
            //var currentWidget = this;
            //if ($(currentWidget.selectMapServ).val() == "") {             
                
            //    $.alert({
            //        title: 'Message!',
            //        content:currentWidget._i18n.SelectMapServiceLabel ,
            //        theme: 'light',
            //        animation: 'zoom',
            //        closeAnimation: 'scale'
            //    });
            //    return false;
            //}
            //else if ($(currentWidget.selectLayer).val() == ""){              
           
            //    $.alert({
            //        title: 'Message!',
            //        content:currentWidget._i18n.SelectLayerLabel ,
            //        theme: 'light',
            //        animation: 'zoom',
            //        closeAnimation: 'scale'
            //    });
            //    return false;
            //}
            //else if ($(currentWidget.selectField).val() == ""){               
               
            //    $.alert({
            //        title: 'Message!',
            //        content: currentWidget._i18n.SelectFieldLabel,
            //        theme: 'light',
            //        animation: 'zoom',
            //        closeAnimation: 'scale'
            //    });
            //    return false;
            //}
           
            //else
                return true;
        },
        
        //This function for validating each form control
        validateSearchCondtion: function () {
            var currentWidget = this;
            if ($(currentWidget.selectMapServ).val() == "") {                
             
                $.alert({
                    title: 'Message!',
                    content: currentWidget._i18n.SelectMapServiceLabel,
                    theme: 'light',
                    animation: 'zoom',
                    closeAnimation: 'scale'
                });
                return false;
            }
            else if ($(currentWidget.selectLayer).val() == "") {                
               
                $.alert({
                    title: 'Message!',
                    content:currentWidget._i18n.SelectLayerLabel ,
                    theme: 'light',
                    animation: 'zoom',
                    closeAnimation: 'scale'
                });
                return false;
            }
            else if ($(currentWidget.selectField).val() == "") {                
               
                $.alert({
                    title: 'Message!',
                    content: currentWidget._i18n.SelectFieldLabel,
                    theme: 'light',
                    animation: 'zoom',
                    closeAnimation: 'scale'
                });
                return false;
            }
            
            else
                return true;
        },
      
        /**
         * <summary>                                                                                             
         * This function for assign symbol for spatial exploration.                                        
         * </summary> 
         * <param name="geometryType">geometryType contain type of the geometry.</param> 
         */
        getGeometrySymbol: function (geometryType) {

            var currentWidget = this;
            var symbol;
            switch (geometryType) {
                case "point":
                case "multipoint":
                      
                    symbol = new esri.symbol.PictureMarkerSymbol({
                        "angle": 0,
                        "xoffset": 0,
                        "yoffset": 12,
                        "type": "esriPMS",
                        "url": "~/../images/MapMarker.png",
                        "contentType": "../images/png",
                        "width": 24,
                        "height": 24
                    });

                    break;
                case "polyline":
                    symbol = new SimpleLineSymbol(SimpleLineSymbol.STYLE_DASH, new Color([255, 0, 0]), 3);
                    break;
                default:
                    symbol = new SimpleFillSymbol(SimpleFillSymbol.STYLE_SOLID,
                                new SimpleLineSymbol(SimpleLineSymbol.STYLE_DASHDOT,
                                new Color([255, 0, 0]), 2), new Color([255, 255, 0, 0.25]));
                    break;
            }
            return symbol;
        },

        /**
         * <summary>                                                                                             
         * This function add the graphic to map and find the results associated with the graphic.                                        
         * </summary> 
         * <param name="evt">evt contain user drawn geometry information</param> 
         */
        onDrawToolbarDrawEnd: function (evt) {
            try {
              
                var currentWidget = this;
                currentWidget.isIdentify = false;
                currentWidget.drawToolbar.deactivate();

                currentWidget.spatialGraphicsLayer.clear();

                // currentWidget.map.graphics.clear();
                //var graphic;
                var graphic = new Graphic(evt.geometry, currentWidget.getGeometrySymbol(evt.geometry.type));
                var newgraphic = currentWidget.spatialGraphicsLayer.add(graphic);
          

                if (evt.geometry.type == "point") {
                    if (g_isBuffer) {
                        currentWidget.doBuffer(evt);
                    }
                    else
                        currentWidget.pointIdentification(evt);
                }
                else if (evt.geometry.type == "polyline") {                  
                    currentWidget.doBuffer(evt);
                }
                else {
                    if (g_isBuffer) {
                        currentWidget.doBuffer(evt);;
                    }
                    else
                        currentWidget.doSpatialFind(evt.geometry);
                }

            }
            catch (e) {
                console.log(e);
            }
        },

        /**
         * <summary>                                                                                             
         * This function create buffer for user drawn geometry.                                        
         * </summary> 
         * <param name="evt">evt contain user drawn geometry information</param> 
         */
        doBuffer:function (evt)
        {
          
            var currentWidget = this;
            var params = new esri.tasks.BufferParameters();
            params.distances = [$(currentWidget.pdistance).val()];          
            params.unit = esri.tasks.GeometryService[$(currentWidget.punit).val()];
            params.bufferSpatialReference = new esri.SpatialReference({ wkid: 32662 });
            params.outSpatialReference = currentWidget.map.spatialReference;
            params.geometries = [evt.geometry];
            currentWidget.gsvc.buffer(params, function (geometries) {
                currentWidget.showBuffer(geometries);
            });
            
        },
     
      /**
       * <summary>                                                                                             
       * This function show the buffer on the map.                                        
       * </summary> 
       * <param name="bufferedGeometries">bufferedGeometries cotains an array of coordinates for showing buffer</param> 
       */
        showBuffer: function (bufferedGeometries)
        {
            var currentWidget = this;
            currentWidget.spatialGraphicsLayer.clear();
            var symbol = new SimpleFillSymbol(
            SimpleFillSymbol.STYLE_SOLID,
            new SimpleLineSymbol(
              SimpleLineSymbol.STYLE_SOLID,
              new Color([255, 0, 0, 0.65]), 2
            ),
            new Color([255, 0, 0, 0.35])
           );

            array.forEach(bufferedGeometries, function (geometry) {
                var graphic = new Graphic(geometry, symbol);
                currentWidget.spatialGraphicsLayer.add(graphic);           
            });
            if (currentWidget.isIdentify)
                currentWidget.findNearestData(bufferedGeometries[0]);
            else
            currentWidget.doSpatialFind(bufferedGeometries[0]);
        },
        findNearestData: function (geom) {
            topic.publish('mapClickMode/setCurrent', 'SpatialSearch');
            var currentWidget = this;
          
            var currentWidget = this;
            try {
                "use strict";
               
                var queryTask, query, strWehere, layerId;
                $(this).addClass("wait");         
                var url = "https://gis2.smartgeoapps.com/arcgis/rest/services/DubaiPolice/PoliceCars/MapServer/0";
                queryTask = new esri.tasks.QueryTask(url);
                query = new esri.tasks.Query();
                query.outFields = ["*"];
                query.returnGeometry = true;
                query.geometry = geom;
               
                queryTask.execute(query, function (results) {
                   // $(currentWidget.SearchResultsWidget.pnlSearchResults).hide();
                    // currentWidget.showSpatialResults(results)
                    currentWidget.highlightResults(results)
                },
                         function (error) {
                             console.log(error);
                         });

            } catch (e) {
                console.log(e);
            }
        },
        highlightResults: function (results) {
            var currentWidget = this;
            resultGeometriesArray = [];
           
            array.map(results.features, function (feature) {
                if (feature.geometry != null) {
                    if (feature.geometry.type == "point")
                        symbol = currentWidget.pointSymbol;
                    else if (feature.geometry.type == "line" || feature.geometry.type == "polyline")
                        symbol = currentWidget.polylineSymbol;
                    else if (feature.geometry.type == "polygon")
                        symbol = currentWidget.polygonSymbol;
                     resultGeometriesArray.push(feature.geometry);

                    currentWidget.spatialGraphicsLayer.add(new Graphic(feature.geometry, symbol));
                    
                }
            });
            if (resultGeometriesArray.length > 0)
             currentWidget.zoomToSearchResults(resultGeometriesArray);
        },
        mapClick : function () {
            topic.publish('mapClickMode/setCurrent', 'SpatialSearch');
            var currentWidget = this;
            currentWidget.isIdentify = true;
            currentWidget.InitializeIdentify();
        },

        InitializeIdentify: function () {
            try {
                var currentWidget = this;
                currentWidget.map.infoWindow.hide();
                currentWidget.map.infoWindow.clearFeatures();
                currentWidget.map.infoWindow.setTitle(currentWidget._i18n.IdentifyingLabel);
                currentWidget.map.infoWindow.setContent('<div class="loading"></div>');
                currentWidget.map.infoWindow.resize(350, 240);
                currentWidget.map.infoWindow.setTitle(currentWidget._i18n.IdentifyResultsLabel);
                //identify task
                currentWidget.map.on("click",
                           function (evt) {
                               if (currentWidget.isIdentify) {
                                   var params = new esri.tasks.BufferParameters();
                                   params.distances = [1];
                                   params.unit = esri.tasks.GeometryService.UNIT_KILOMETER;
                                   params.bufferSpatialReference = new esri.SpatialReference({ wkid: 32662 });
                                   params.outSpatialReference = currentWidget.map.spatialReference;
                                   params.geometries = [evt.mapPoint];
                                   currentWidget.gsvc.buffer(params, function (geometries) {
                                       currentWidget.showBuffer(geometries);
                                   });
                               }
                           }
                  );
            }
            catch (e) {
                console.log(e);
            }

        },
       
        _btnReset:function()
        {
            topic.publish('mapClickMode/setCurrent', 'SpatialSearch');
            var currentWidget = this;
                          
                    
            $(currentWidget.selectLayer).select2('data', null)
            $(currentWidget.selectField).select2('data', null)
            $(currentWidget.selectMapServ).select2('data', null);
            
            $(currentWidget.selectMapServ)[0].selectedIndex = 0;
            currentWidget.cleardropdown($(currentWidget.selectLayer)[0]);
            currentWidget.cleardropdown($(currentWidget.selectField)[0]);
                 
     
        },

        clearGraphics: function ()
        {
            topic.publish('mapClickMode/setCurrent', 'SpatialSearch');
            var currentWidget = this;
          
            currentWidget.spatialGraphicsLayer.clear();
            currentWidget.map.infoWindow.hide();
          
            $(currentWidget.SearchResultsWidget.pnlSearchResults).hide();
             
            $(currentWidget.SearchResultsWidget.SearchResultsWindowIcon).removeClass("panel-collapsed");
            $(currentWidget.SearchResultsWidget.SearchResultsWindowIcon).parents('.panel').find('.panel-body').slideDown();
            $(currentWidget.SearchResultsWidget.SearchResultsWindowIcon).find('img').attr("src", "~/../images/arrow_down.png");
            //$(currentWidget.SearchResultsWidget.pnlSearchResults).css("width", "700px");
            $(currentWidget.pdistance).val("20");
            $(currentWidget.punit).prop("selectedIndex", 2);
            currentWidget.drawToolbar.deactivate();

            $(currentWidget.imgPoint).removeClass("tool-select-btn");
            $(currentWidget.imgPolygon).removeClass("tool-select-btn");
            $(currentWidget.imgPolyline).removeClass("tool-select-btn");
            $(currentWidget.imgPointBuffer).removeClass("tool-select-btn");
            $(currentWidget.imgPolygonBuffer).removeClass("tool-select-btn");

         

            $(currentWidget.selectLayer).select2('data', null)
            $(currentWidget.selectField).select2('data', null)
            $(currentWidget.selectMapServ).select2('data', null);

            $(currentWidget.selectMapServ)[0].selectedIndex = 0;
            currentWidget.cleardropdown($(currentWidget.selectLayer)[0]);
            currentWidget.cleardropdown($(currentWidget.selectField)[0]);
        },
       
        makeZoomButton: function (id) {
            //set the feature 'id' as the alt value for the image so that it can be used to query below
            var zBtn = "<div data-dojo-type='dijit/form/Button'><img src='~/../images/zoom.png' alt='" + id + "'";
            zBtn = zBtn + "title='Zoom' width='18' height='18'></div>";
            return zBtn;
        },

        makeIdentifyButton: function (id) {
            //set the feature 'id' as the alt value for the image so that it can be used to query below
            var zBtn = "<div data-dojo-type='dijit/form/Button'><img src='~/../images/identify.png' alt='" + id + "'";
            zBtn = zBtn + "title='Identify' width='18' height='18'></div>";

            return zBtn;
        },
     
        drawPoint: function () {
          
            var currentWidget = this;
            topic.publish('mapClickMode/setCurrent', 'SpatialSearch');
            if (this.validateRequiredFields()) {
           
                this.showhide(false);
                this.drawToolbar.activate(Draw.POINT);
                g_isBuffer = false;
               
            }
           
        },
        drawPolyLine: function () {
            topic.publish('mapClickMode/setCurrent', 'SpatialSearch');
            if (this.validateRequiredFields()) {
           
                this.showhide(true);
                this.drawToolbar.activate(Draw.POLYLINE);
                g_isBuffer = true;
            }

        },
        //Added by PVS
        drawPointWithBuffer: function () {
            topic.publish('mapClickMode/setCurrent', 'SpatialSearch');
            if (this.validateRequiredFields()) {
                this.showhide(true);
                this.drawToolbar.activate(Draw.POINT);
                g_isBuffer = true;
            }
        },
      
        drawPolygon: function () {
            topic.publish('mapClickMode/setCurrent', 'SpatialSearch');
            if (this.validateRequiredFields()) {
                this.showhide(false);
                this.drawToolbar.activate(Draw.POLYGON);
                g_isBuffer = false;
            }
            
        },
        //Added by PVS
        drawPolygonWithBuffer: function () {
            topic.publish('mapClickMode/setCurrent', 'SpatialSearch');
            if (this.validateRequiredFields()) {
                this.showhide(true);
                this.drawToolbar.activate(Draw.POLYGON);
                g_isBuffer = true;
            }

        },

        drawRectangle: function () {
            topic.publish('mapClickMode/setCurrent', 'spatialquery');
         
            this.drawToolbar.activate(Draw.RECTANGLE);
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
                //var url = $(currentWidget.selectMapServ).val() + "/" + layerId;
                var url = currentWidget.SelectedItem;
                console.log(url);
                queryTask = new esri.tasks.QueryTask(url);


                //Define query parameters
                query = new esri.tasks.Query();             
                query.outFields = ["*"];
                //query.outSpatialReference = currentWidget.map.spatialReference;
               // query.outFields = ["objectid"];
                query.returnGeometry = true;
                query.geometry = geometry;
                // query.where = "";
               // query.where = "1=1";
               
                queryTask.execute(query, function (results) {
                    $(currentWidget.SearchResultsWidget.pnlSearchResults).hide();

                    currentWidget.showSpatialResults(results)
                },
                         function (error) {
                             console.log(error);
                         });

            } catch (e) {
                currentWidget.LogError("Error occurred while searching features by attributes:", e, true);
            }
        },

        pointsInPolyline: function (geometry) {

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
                query.spatialRelationship = esri.tasks.Query.SPATIAL_REL_INDEXINTERSECTS;
                query.where = "1=1";
               

                queryTask.execute(query, function (results) {
                    $(currentWidget.SearchResultsWidget.pnlSearchResults).hide();

                    currentWidget.showSpatialResults(results)
                },
                         function (error) {
                             console.log(error);
                         });

            } catch (e) {
                currentWidget.LogError("Error occurred while searching features by attributes:", e, true);
            }
        },
        zoomToSearchResults:function(resultgeometries)
        {
            var currentWidget = this;
            currentWidget.gsvc.union(resultgeometries, function (resultGeometry) {
                currentWidget.map.setExtent(resultGeometry.getExtent().expand(2));
            }
            
            //function (error) {
            //    console.log(error);
            //}
            );
        },
        showSpatialResults: function (results) {
            try{
                var currentWidget = this;
                $(currentWidget.SearchResultsWidget.ResultsGrid).empty();
                require([
                            "dojo/_base/array", "dojo/_base/declare", "dgrid/OnDemandGrid", "dgrid/Selection", "dojo/store/Memory", "dgrid/extensions/Pagination"

                ], function (
                            array, declare, Grid, Selection, Memory, Pagination

                        ) {

                    var infoSymbol, items, graphic, data;
                    
                    //This function works with an array of FindResult that the task returns
                  
                    if (!results.hasOwnProperty("features") || results.features.length == 0) {                       
                     
                        $.alert({
                            title: 'Message!',
                            content:currentWidget._i18n.NoResultsLabel ,
                            theme: 'light',
                            animation: 'zoom',
                            closeAnimation: 'scale'
                        });
                        return; // no features, something went wrong
                    }
                    if (results.features.length == 0) {
                        $.alert({
                            title: 'Message!',
                            content: currentWidget._i18n.NoResultsLabel,
                            theme: 'light',
                            animation: 'zoom',
                            closeAnimation: 'scale'
                        });
                        return; // no features, something went wrong
                    }
                    var strData = "";

                    for (var i = 0; i < results.fields.length; i++) {
                        if (i < results.fields.length - 1)
                            strData = strData + results.fields[i].name + ",";
                        else
                            strData = strData + results.fields[i].name + "\r\n";
                    }

                    var spatial_Grid = declare([Grid, Selection, Pagination]);

                    var columns = [{
                        label: "Zoom",  //wasn't able to inject an HTML <div> with image here                       
                        field: currentWidget.advsrch_OIDName,
                        formatter: currentWidget.makeZoomButton
                    }, {
                        label: "Identify",
                        field: currentWidget.advsrch_OIDName,
                        formatter: currentWidget.makeIdentifyButton
                    }];

                    for (var i = 0; i < currentWidget.selectedItemFields.length; i++)
                    {
                        columns.push({ "label": currentWidget.selectedItemFields[i], "field": currentWidget.selectedItemFields[i] })
                    }

                    //restrict sorting to the state name field
                    for (var i = 0; i < columns.length; i++) {
                        if (i == 2) {
                            columns[i].sortable = true;
                        } else {
                            columns[i].sortable = false;
                        }
                    }

                    grid = new spatial_Grid({
                        bufferRows: Infinity,
                        columns: columns,
                        pagingLinks: true,
                        pagingTextBox: false,
                        firstLastArrows: true,                      
                        rowsPerPage: 11,                      
                        noDataMessage: currentWidget._i18n.noDataMessageLabel,
                    }, currentWidget.SearchResultsWidget.ResultsGrid);

                    var intFeatCnt = results.features.length;
                    var symbol;
                    var resultGeometriesArray = [];

                    //create array of attributes

                    items = array.map(results.features, function (feature) {
                        if (feature.geometry != null) {
                            if (feature.geometry.type == "point")
                                symbol = currentWidget.pointSymbol;
                            else if (feature.geometry.type == "line" || feature.geometry.type == "polyline")
                                symbol = currentWidget.polylineSymbol;
                            else if (feature.geometry.type == "polygon")
                                symbol = currentWidget.polygonSymbol;
                            resultGeometriesArray.push(feature.geometry);
                           
                            currentWidget.spatialGraphicsLayer.add(new Graphic(feature.geometry, symbol));
                            return feature.attributes;
                        }
                        else {
                            console.log(feature);
                        }
                      
                    });
                    if (resultGeometriesArray.length > 0)
                        currentWidget.zoomToSearchResults(resultGeometriesArray);
                    array.map(items, function (item) {
                        if (item) {
                        
                            for (var prop in item) {
                                if (item.hasOwnProperty(prop)) {
                                    var colVal = item[prop];
                                    if (typeof colVal === 'string'){
                                        colVal = colVal.replace("\r\n", "");
                                        colVal = colVal.replace(",", "");
                                    }
                                    strData = strData + colVal + ",";
                                }
                            }
                            strData = strData.substring(0, strData.length - 1);
                            strData = strData + "\r\n";
                        }
                    });

                    currentWidget.SearchResultsWidget.exportData = strData;
                   

                    $(currentWidget.SearchResultsWidget.totSelFeatCnt).text(currentWidget._i18n.TotalSearchRecordsLabel + intFeatCnt.toString());

                    //idProperty must be set manually if value is something other than 'id'
                    var memStore = new Memory({
                        data: items,
                        idProperty: currentWidget.advsrch_OIDName
                    });
                  
                    window.grid.set("store", memStore);
                    window.grid.set("sort", results.displayFieldName);
                
                    currentWidget.advsrch_gFilteredLyrName = $(currentWidget.selectMapServ).val() + "/" + $(currentWidget.selectLayer).val();

                   var fldOIDClick = ".field-" + currentWidget.advsrch_OIDName.toString() + ":click";
                    
                    //grid.on(".field-" + currentWidget.advsrch_OIDName + ":click", function (e) {
                   grid.on(".dgrid-cell" + ":click", function (e) {
                       if (e.target.src) {
                           //retrieve the ObjectId when someone clicks on the magnifying glass                             
                           if (e.target.src.indexOf("zoom.png") > 0) {
                               currentWidget.zoomRow(e.target.alt);
                           }
                           else if (e.target.src.indexOf("identify.png") > 0)
                               currentWidget.identifyRow(e.target.alt);
                       }
                   });
                   // if(currentWidget.selectedItemFields.length > 2)
                  // $(currentWidget.SearchResultsWidget.pnlSearchResults).css("width", "700px!important");
                   $(currentWidget.SearchResultsWidget.pnlSearchResults).css("height", "284px!important");
                    //else
                      //  $(currentWidget.SearchResultsWidget.pnlSearchResults).css("width", "350px!important");
                    $(currentWidget.SearchResultsWidget.SearchResultsWindowIcon).removeClass("panel-collapsed");
                    $(currentWidget.SearchResultsWidget.SearchResultsWindowIcon).parents('.panel').find('.panel-body').slideDown();
                    $(currentWidget.SearchResultsWidget.SearchResultsWindowIcon).find('img').attr("src", "~/../images/arrow_down.png");
                  //  
                    $(currentWidget.SearchResultsWidget.pnlSearchResults).animate({ "opacity": "show", bottom: "0" }, 500);
                });
            }
            catch (e) {
                $.alert({
                    title: 'Message!',
                    content: e,
                    theme: 'light',
                    animation: 'zoom',
                    closeAnimation: 'scale'
                });;
            }
        },

        showhide:function(IsBuffer)
        {
            var div = document.getElementById("divBuffer");
            if (IsBuffer) {
                div.style.display = "block";
            }
            else {

                div.style.display = "none";
            }
                
        },

        pointIdentification: function (geometry) {
            var currentWidget = this;
            var identifyTask, identifyParams;
            var queryTask, query, strWehere, layerId;
            layerId = $(currentWidget.selectLayer).val();
            var url = $(currentWidget.selectMapServ).val();
            queryTask = new esri.tasks.QueryTask(url);
         
            identifyTask = new IdentifyTask(url);
            
            identifyParams = new IdentifyParameters();
            identifyParams.tolerance = 3;
            identifyParams.returnGeometry = true;
            identifyParams.layerIds = [layerId];
            identifyParams.layerOption = IdentifyParameters.LAYER_OPTION_ALL;
            identifyParams.width = currentWidget.map.width;
            identifyParams.height = currentWidget.map.height;

            identifyParams.geometry = geometry.geometry;
            identifyParams.mapExtent = currentWidget.map.extent;
                        
            identifyTask.execute(identifyParams, function (idResults) {
                $(currentWidget.SearchResultsWidget.ResultsGrid).empty();
                $(currentWidget.SearchResultsWidget.pnlSearchResults).hide();
                currentWidget.showSpatialPointResults(idResults[0])
               
            });
               
        },

        showSpatialPointResults: function (results) {

            var currentWidget = this;
            require([
                        "dojo/_base/array", "dojo/_base/declare", "dgrid/OnDemandGrid", "dgrid/Selection", "dojo/store/Memory", "dgrid/extensions/Pagination"

            ], function (
                        array, declare, Grid, Selection, Memory, Pagination

                    ) {

                var infoSymbol,  graphic, data;

                var items = {};
                var pkVal = "";
                //This function works with an array of FindResult that the task returns
                
                if (results == null)
                {                                    
                    $.alert({
                        title: 'Message!',
                        content: currentWidget._i18n.NoResultsLabel,
                        theme: 'light',
                        animation: 'zoom',
                        closeAnimation: 'scale'
                    });
                    return; // no features, something went wrong
                }

                var strData = "";
               
                for (var key in results.feature.attributes) {
                    strData = strData + key + ",";
                   
                }
                strData = strData.substring(0, strData.length - 1)
                strData = strData + "\r\n";

                var spatial_Grid = declare([Grid, Selection, Pagination]);

                var columns = [{
                    label: currentWidget._i18n.ZoomLabel,  //wasn't able to inject an HTML <div> with image here
                    field: currentWidget.advsrch_OIDName,
                    formatter: currentWidget.makeZoomButton
                }, {
                    label: currentWidget._i18n.IdentifyLabel,
                    field: currentWidget.advsrch_OIDName,
                    formatter: currentWidget.makeIdentifyButton
                }, {
                    label: $(currentWidget.selectField).val(),                  
                    field: $(currentWidget.selectField).find('option:selected').text()
                }];

                //restrict sorting to the state name field
                for (var i = 0; i < columns.length; i++) {
                    if (i == 2) {
                        columns[i].sortable = true;
                    } else {
                        columns[i].sortable = false;
                    }
                }

                grid = new spatial_Grid({
                    bufferRows: Infinity,
                    columns: columns,
                    pagingLinks: 1,
                    pagingTextBox: true,
                    firstLastArrows: true,
                    pageSizeOptions: [10, 15, 25]
                }, currentWidget.SearchResultsWidget.ResultsGrid);              

                var primaryKey = currentWidget.advsrch_OIDName;
                var primarykeyalias=currentWidget.advsrch_aliasName;
                var dynamicField = $(currentWidget.selectField).find('option:selected').text();
                
                pkVal = results.feature.attributes[eval("primaryKey")];
                if (pkVal == null)
                    pkVal = results.feature.attributes[eval("primarykeyalias")];
                var dynVal = results.feature.attributes[eval("dynamicField")];
             
                items[eval("primaryKey")] = pkVal;
                items[eval("dynamicField")] = dynVal;
                items = [items];             
               
                for (var key in results.feature.attributes) {
                    strData = strData + results.feature.attributes[key] + ",";

                }
                strData = strData.substring(0, strData.length - 1)
                strData = strData + "\r\n";
          
                currentWidget.SearchResultsWidget.exportData = strData;

                $(currentWidget.SearchResultsWidget.totSelFeatCnt).text("Total Search Records: 1");

                //idProperty must be set manually if value is something other than 'id'
                var memStore = new Memory({
                    data: items,
                    idProperty: currentWidget.advsrch_OIDName
                });
              
                window.grid.set("store", memStore);
                window.grid.set("sort", results.displayFieldName);

                currentWidget.advsrch_gFilteredLyrName = $(currentWidget.selectMapServ).val() + "/" + $(currentWidget.selectLayer).val();

                var fldOIDClick = ".field-" + currentWidget.advsrch_OIDName.toString() + ":click";

                //grid.on(".field-" + currentWidget.advsrch_OIDName + ":click", function (e) {
                grid.on(".dgrid-cell" + ":click", function (e) {
                        if (e.target.src) {
                            //retrieve the ObjectId when someone clicks on the magnifying glass                             
                            if (e.target.src.indexOf("zoom.png") > 0) {
                                currentWidget.zoomRow(e.target.alt);
                            }
                            else if (e.target.src.indexOf("identify.png") > 0)
                                currentWidget.identifyRow(e.target.alt);
                        }
                    });

                $(currentWidget.SearchResultsWidget.pnlSearchResults).animate({ "opacity": "show", bottom: "0" }, 500);
            });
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
        nls:null,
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
          
            $(currentWidget.pnlSearchResults).animate({ "opacity": "hide", bottom: "0" }, 500);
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
                    $WindowIcon.find('img').attr("src", "~/../images/arrow_up.png");
                   // $(currentWidget.pnlSearchResults).css("width", "200px");
                   // $(currentWidget.pnlSearchResults).css("height", "20px");
                    
                } else {
                    $WindowIcon.parents('.panel').find('.panel-body').slideDown();
                    $WindowIcon.removeClass('panel-collapsed');                   
                    $WindowIcon.find('img').attr("src", "~/../images/arrow_down.png");
                   // $(currentWidget.pnlSearchResults).css("width", "100%");
                    //$(currentWidget.pnlSearchResults).css("height", "284px");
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
                    $this.find('img').attr("src", "~/../images/arrow_up.png");
                   // $(currentWidget.pnlSearchResults)[0].style.width = "200px";
                }
                else {
                    $this.removeClass('panel-collapsed');                    
                    $this.find('img').attr("src", "~/../images/arrow_down.png");
                   // $(currentWidget.pnlSearchResults)[0].style.width = "700px";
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
            strData = strData.replace(/\\/g, ' ');

            //make filename unique by acppending timestamp.
            var now = new Date;
            var utc_timestamp = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate(),
              now.getHours(), now.getMinutes(), now.getSeconds(), now.getMilliseconds());
            console.log("utc_timestamp: " + utc_timestamp);
            var strFilename = "SearchResults" + utc_timestamp + ".csv";
            var webserviceUrl = "";
            var downloadfileurl = "";

            webserviceUrl = "~/../services/eMapServices.asmx/writeDataToCSV";
            downloadfileurl = "~/../TempUserFiles/" +strFilename

            //if (window.location.hostname == "localhost") {
            //    webserviceUrl = "../../../../services/eMapServices.asmx/writeDataToCSV";
                
            //    downloadfileurl = "../../../../TempUserFiles/" + strFilename
            //}
            //else {
            //    webserviceUrl = "../../../../adfcawebservices/services/eMapServices.asmx/writeDataToCSV";
            //    downloadfileurl = "../../../../adfcawebservices/TempUserFiles/" + strFilename

            //}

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
                        
                        var link = document.createElement("a");
                        //link.download = "excel Export";
                        link.href = downloadfileurl;
                        link.click();
                        
                        $.alert({
                            title: 'Message!',
                            content: currentWidget.nls.DownloadMsg,
                            theme: 'light',
                            animation: 'zoom',
                            closeAnimation: 'scale'
                        });
                     
                    }
                    

                },
                error: function (response) {

                    $.alert({
                        title: 'Message!',
                        content:response.status + " " + response.statusText,
                        theme: 'light',
                        animation: 'zoom',
                        closeAnimation: 'scale'
                    });
                }
            });

            
        }
        catch (e) {
            console.log(e);
        }



        },
        

    });
    return Widget;
});