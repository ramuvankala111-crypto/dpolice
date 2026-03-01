define([
    "dojo/_base/declare",
    "dojo/_base/lang",
    "dijit/_WidgetBase",
    "dojo/i18n!emap/Bookmarks/nls/jsapi", // localization   
    'esri/dijit/Bookmarks',
	'dojo/json',
	'dojo/cookie',
     'esri/dijit/PopupTemplate',
     'esri/symbols/PictureMarkerSymbol',
     'esri/renderers/ClassBreaksRenderer',
     'esri/symbols/SimpleLineSymbol',
     'esri/symbols/SimpleFillSymbol',
     'esri/symbols/SimpleMarkerSymbol',
     'dojo/_base/Color',
   "./ClusterFeatureLayer",
],
function (
    declare,
    lang,
    _WidgetBase,
    i18n,
    Bookmarks, json, cookie, PopupTemplate, PictureMarkerSymbol, ClassBreaksRenderer, SimpleLineSymbol, SimpleFillSymbol,SimpleMarkerSymbol,Color,
    ClusterFeatureLayer
) {
    var Widget = declare("emap.ClusterLayerWidget", [_WidgetBase], {

        // template HTML

        theme: "HomeButton",
        map: null,
        visible: true,
        useLocalStorage: null,
        clusterLayer:null,
       
        // lifecycle: 1
        constructor: function (options) {

            // mix in settings and defaults           
            options = options || {};
            lang.mixin(this, options); //update the properties
            // store localized strings
            this._i18n = i18n;

        },
        // bind listener for button to action
        postCreate: function () {
            try {
                var currentWidget = this;
                this.inherited(arguments);


            } catch (e) {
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


                currentWidget.addClusters();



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


        addClusters: function () {
               
            var currentWidget = this;
                  // popupTemplate to work with attributes specific to this dataset
                        var popupTemplate = PopupTemplate({
                            'title': '',
                            'fieldInfos': [{
                                'fieldName': 'HOLDING_NUMBER',
                                'label': 'Holding Number: ',
                                visible: true
                            }, {
                                'fieldName': 'VETERINARY_CLINIC_EN',
                                'label': 'Veterinary Clinic: ',
                                visible: true
                            }]
                        });
                        /*
                        var popupTemplate = PopupTemplate({
                          'title': '',
                          'fieldInfos': [{
                            'fieldName': 'CaseNum',
                            'label': 'Case Number: ',
                            visible: true
                          }, {
                            'fieldName': 'Block',
                            'label': 'Block: ',
                            visible: true
                          }, {
                            'fieldName': 'Descrip',
                            'label': 'Description: ',
                            visible: true
                          }]
                        });
                        */
                        console.log(currentWidget.map.spatialReference);
                 
                        // cluster layer that uses OpenLayers style clustering
                        // class break renderer service
                        // http://services.arcgis.com/V6ZHFr6zdgNZuVG0/ArcGIS/rest/services/CTAStationStats/FeatureServer/0
                        // simple renderer service
                        // http://services.arcgis.com/V6ZHFr6zdgNZuVG0/arcgis/rest/services/ChicagoCrime/FeatureServer/0
                        clusterLayer = new ClusterFeatureLayer({
                            'url': 'http://smartgeoapps.com/arcgis/rest/services/Testing/FeatureService_AnimalWealth/FeatureServer/0',
                            'distance': 100,
                            'id': 'clusters',
                            'labelColor': '#fff',
                            'resolution': currentWidget.map.extent.getWidth() / map.width,
                            'singleColor': '#888',
                            'singleTemplate': popupTemplate,
                            'useDefaultSymbol': true,
                            ' spatialReferenc': currentWidget.map.spatialReference, //new SpatialReference({ 'wkid': 4326 }),
                            'objectIdField': 'OBJECTID' // define the objectid field
                        });
                        var picBaseUrl = 'http://static.arcgis.com/images/Symbols/Shapes/';
                        var defaultSym = new PictureMarkerSymbol(picBaseUrl + 'BluePin1LargeB.png', 32, 32).setOffset(0, 15);
                        var renderer = new ClassBreaksRenderer(defaultSym, 'clusterCount');
                        var sls = SimpleLineSymbol;
                        var sms = SimpleMarkerSymbol;

                        var small = new sms('circle', 20,
                                    new sls(sls.STYLE_SOLID, new Color([255, 191, 0, 0.25]), 15),
                                    new Color([255, 191, 0, 0.5]));

                        var medium = new sms('circle', 30,
                                                  new sls(sls.STYLE_SOLID, new Color([148, 0, 211, 0.25]), 15),
                                                  new Color([148, 0, 211, 0.5]));
                        var large = new sms('circle', 50,
                                    new sls(sls.STYLE_SOLID, new Color([255, 0, 0, 0.25]), 15),
                                    new Color([255, 0, 0, 0.5]));

               

                        renderer.addBreak(2, 10, small);
                        renderer.addBreak(10, 25, medium);
                        renderer.addBreak(25, 5000, large);
                

                        // Providing a ClassBreakRenderer is also optional
                        //clusterLayer.setRenderer(renderer);
                        currentWidget.map.addLayer(clusterLayer);

                        //// close the info window when the map is clicked

                        currentWidget.map.on('click',
                            function ()
                                    {
                                        currentWidget.cleanUp()
                                    });

                        //// close the info window when esc is pressed
                        //currentWidget.map.on('key-down', function (e) {
                        //    if (e.keyCode === 27) {
                        //        currentWidget.cleanUp();
                        //    }
                        //});
                    },

        cleanUp: function () {
            var currentWidget = this;
            currentWidget.map.infoWindow.hide();
                //clusterLayer.clearSingles();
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