define([
    "dojo/dom",
     "dojo/_base/Color",
    "dojo/Evented",
    "dojo/_base/declare",
    "dojo/_base/lang",
    "dojo/_base/array",
    'dojo/topic',
    "dojo/has", // feature detection
    "esri/kernel", // esri namespace
    "dijit/_WidgetBase",
    "dijit/a11yclick", // Custom press, release, and click synthetic events which trigger on a left mouse click, touch, or space/enter keyup.
    "dijit/_TemplatedMixin",
    'dijit/_WidgetsInTemplateMixin',
    "dojo/on",
    "dojo/Deferred",
    "dojo/text!emap/HoverWidget/templates/HoverWidget.html", // template html
    "dojo/i18n!emap/HoverWidget/nls/jsapi", // localization
    "esri/dijit/OverviewMap",
     "esri/layers/ArcGISTiledMapServiceLayer",
      "esri/dijit/Scalebar",
       'esri/dijit/LocateButton',
   'xstyle/css!../HoverWidget/css/HoverWidget.css'
],
function (
    dom,
    Color,
    Evented,
    declare,
    lang,array,
    topic,
    has, esriNS,
    _WidgetBase, a11yclick, _TemplatedMixin, _WidgetsInTemplateMixin,
    on,
    Deferred,
    dijitTemplate, i18n, OverviewMap, ArcGISTiledMapServiceLayer, Scalebar, LocateButton
    
   
) {
    var Widget = declare("emap.HoverWidget", [_WidgetBase, _TemplatedMixin, Evented], {

        // template HTML
        templateString: dijitTemplate,
        theme: "HomeButton",
        map: null,
        visible: true,
       // overviewMapDijit:null,
        // lifecycle: 1
        constructor: function (options) {
          
            // mix in settings and defaults           
            options = options || {};
            lang.mixin(this, options); //update the properties

            // widget node
            //this.domNode = srcRefNode;

            // store localized strings
            this._i18n = i18n;

        },
        // bind listener for button to action
        postCreate: function () {
            try{
                this.inherited(arguments);
                var currentWidget = this;

                //if (currentWidget.scalebar)
                //{
                //    var scalebar = new Scalebar({
                //        map: currentWidget.map,
                //        scalebarUnit: "dual"
                //    });
                //}
                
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
                    console.log('HoverWidget::map required');
                }
               
                
                currentWidget.ConfigureHover(currentWidget.HoverLayers);

                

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
        ConfigureHover: function (HoverLayers) {

            var currentWidget = this;

            var dialog;
            require([
               "esri/layers/FeatureLayer",
              "esri/symbols/SimpleMarkerSymbol", "esri/symbols/SimpleLineSymbol",
              "esri/renderers/SimpleRenderer", "esri/graphic", "esri/lang",
              "esri/Color", "dojo/number", "dojo/dom-style",
              "dijit/TooltipDialog", "dijit/popup", "dojo/domReady!"
            ], function (
              FeatureLayer,
              SimpleMarkerSymbol, SimpleLineSymbol,
              SimpleRenderer, Graphic, esriLang,
              Color, number, domStyle,
              TooltipDialog, dijitPopup
            ) {

                var symbol = new SimpleMarkerSymbol({
                    "color": [255, 255, 255, 0],
                    "size": 12,
                    //"angle": -30,
                    "xoffset": 0,
                    "yoffset": 0,
                    "type": "esriSMS",
                    "style": "esriSMSCircle",
                    //"outline": {
                    //    "color": [0, 0, 0, 255],
                    //    "width": 1,
                    //    "type": "esriSLS",
                    //    "style": "esriSLSSolid"
                    //}
                });
                //var highlightSymbol = new SimpleFillSymbol(
                //  SimpleFillSymbol.STYLE_SOLID,
                //  new SimpleLineSymbol(
                //    SimpleLineSymbol.STYLE_SOLID,
                //    new Color([255, 0, 0]), 3
                //  ),
                //  new Color([125, 125, 125, 0.35])
                //);


                dialog = new TooltipDialog({
                    id: "tooltipDialog",
                    style: "position: absolute;  font: normal normal normal 10pt Helvetica;z-index:100"
                });
                dojo.addClass(dialog.domNode, "hoverWidgetDialog");
                dialog.startup();
                currentWidget.map.graphics.enableMouseEvents();

                var HoverLayersArray = [];

                array.forEach(HoverLayers, function (hoverLayerName, i) {

                    //console.log(hoverLayerName);

                    HoverLayersArray.push(new FeatureLayer(hoverLayerName, {
                        mode: FeatureLayer.MODE_SNAPSHOT,
                        outFields: ["*"],
                        "opacity":1.0,
                        //["OFFICE_NAME_EN ", "TYPE_EN", "OBJECTID"]
                    }));

                    HoverLayersArray[i].setRenderer(new SimpleRenderer(symbol));
                    currentWidget.map.addLayer(HoverLayersArray[i]);
                    HoverLayersArray[i].on("mouse-out", function () {
                        closeDialog();
                    }
                    );


                    //listen for when the onMouseOver event fires on the countiesGraphicsLayer
                    //when fired, create a new graphic with the geometry from the event.graphic and add it to the maps graphics layer
                    HoverLayersArray[i].on("mouse-over", function (evt) {

                        //console.log(evt.graphic._layer.displayField);

                        var t = "<b>${" + evt.graphic._layer.displayField + "}</b>";
                        var content = esriLang.substitute(evt.graphic.attributes, t);
                        //var highlightGraphic = new Graphic(evt.graphic.geometry,highlightSymbol);
                        //currentWidget.map.graphics.add(highlightGraphic);

                        dialog.setContent(content);
                        dijitPopup.open({
                            popup: dialog,
                            x: evt.pageX,
                            y: evt.pageY
                        });
                    });


                });

                function closeDialog() {
                    //console.log("close dialog");
                    //currentWidget.map.graphics.clear();
                    dijitPopup.close(dialog);
                }

            });

        },
        ConfigureHover3: function (HoverLayers) {

            var currentWidget = this;

            var dialog;
            require([
       "esri/map",
       "esri/graphic",
       "esri/InfoTemplate",
       "esri/SpatialReference",
       "esri/geometry/Extent",
       "esri/layers/GraphicsLayer",
       "esri/symbols/SimpleMarkerSymbol",
       "esri/symbols/SimpleLineSymbol",
       "esri/tasks/query",
       "esri/tasks/QueryTask",
       "esri/Color",
       "dijit/TooltipDialog", "dijit/popup",
       "dojo/domReady!"
            ],
       function (
         Map, Graphic, InfoTemplate, SpatialReference, Extent, GraphicsLayer,
         SimpleMarkerSymbol, SimpleLineSymbol, Query, QueryTask, Color,
          TooltipDialog, dijitPopup
       ) {

                var symbol = new SimpleMarkerSymbol({
                    "color": [255, 255, 0,10],
                    "size": 12,
                    //"angle": -30,
                    "xoffset": 0,
                    "yoffset": 0,
                    "type": "esriSMS",
                    "style": "esriSMSCircle",
                    //"outline": {
                    //    "color": [0, 0, 0, 255],
                    //    "width": 1,
                    //    "type": "esriSLS",
                    //    "style": "esriSLSSolid"
                    //}
                });
                dialog = new TooltipDialog({
                    id: "tooltipDialog",
                    style: "position: absolute;  font: normal normal normal 10pt Helvetica;z-index:100"
                });
                dojo.addClass(dialog.domNode, "hoverWidgetDialog");
                dialog.startup();

                var infoTemplate = new InfoTemplate();
                var content = 
                              "<b>Object ID:</b>${OBJECTID}";
                infoTemplate.setTitle("${OBJECTID}");
                infoTemplate.setContent(content);
                

                var HoverLayersArray = [];

                array.forEach(HoverLayers, function (hoverLayerName, i) {

                        var queryTask = new QueryTask(hoverLayerName);
                        //build query filter
                        var query = new Query();
                        query.returnGeometry = true;
                        query.outFields = ["OBJECTID"];
                        query.outSpatialReference = { "wkid": currentWidget.map.spatialReference };
                        query.where = "1=1";
                        var countiesGraphicsLayer = new GraphicsLayer();
                        currentWidget.map.graphics.enableMouseEvents();
                        queryTask.on("complete", function (event) {

                            var features = event.featureSet.features;
                            //QueryTask returns a featureSet.
                            //Loop through features in the featureSet and add them to the map.
                            var featureCount = features.length;
                            for (var i = 0; i < featureCount; i++) {
                                //Get the current feature from the featureSet.
                                var graphic = features[i]; //Feature is a graphic
                                //graphic.setInfoTemplate(infoTemplate);
                                graphic.setSymbol(symbol);
                                //currentWidget.map.graphics.add(graphic);
                                countiesGraphicsLayer.add(graphic);
                            }
                            currentWidget.map.addLayer(countiesGraphicsLayer);
                           // currentWidget.map.

                        });

                        countiesGraphicsLayer.on("mouse-over", function (event) {
                            //console.log("mouse-over");
                            //console.log(event);
                            var graphic = event.graphic;
                            dialog.setContent(graphic.getContent());
                            dijitPopup.open({
                                popup: dialog,
                                x: event.pageX,
                                y: event.pageY
                            });


                        });

                    //listen for when map.graphics mouse-out event is fired
                    //and then clear the highlight graphic
                    //and hide the info window
                        countiesGraphicsLayer.on("mouse-out", function () {
                            dijitPopup.close(dialog);
                        });
                        
                        currentWidget.map.graphics.enableMouseEvents();
                        queryTask.execute(query);

                });

               

            });

        },
        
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