define([
    "dojo/dom",
     "dojo/_base/Color",
    "dojo/Evented",
    "dojo/_base/declare",
    "dojo/_base/lang",
    "dojo/has", // feature detection
    "esri/kernel", // esri namespace
    "dijit/_WidgetBase",
    "dijit/a11yclick", // Custom press, release, and click synthetic events which trigger on a left mouse click, touch, or space/enter keyup.
    "dijit/_TemplatedMixin",
    'dijit/_WidgetsInTemplateMixin',
    "dojo/on",
    "dojo/Deferred",
    "dojo/text!emap/GoToXY/templates/GoToXY.html", // template html
    "dojo/i18n!emap/GoToXY/nls/strings", // localization
    "dojo/dom-class",
    "dojo/dom-style",
    "esri/symbols/PictureMarkerSymbol",
    "esri/graphic",
    "esri/symbols/SimpleMarkerSymbol",
     "esri/symbols/Font",
      "esri/symbols/TextSymbol",
      "dojo/number", 'dojo/topic',
   'xstyle/css!../GoToXY/css/GoToXY.css'
],
function (
    dom,
    Color,
    Evented,
    declare,
    lang,
    has, esriNS,
    _WidgetBase, a11yclick, _TemplatedMixin, _WidgetsInTemplateMixin,
    on,
    Deferred,
    dijitTemplate,  i18n,
    domClass, domStyle,
    PictureMarkerSymbol, Graphic, SimpleMarkerSymbol, Font, TextSymbol,number,topic
    
) {
    var Widget = declare("emap.GoToXY", [_WidgetBase, _TemplatedMixin, Evented], {

        // template HTML
        templateString: dijitTemplate,
        theme: "HomeButton",
        map: null,
        visible: true,
        
        // lifecycle: 1
        constructor: function (options, srcRefNode) {
           
            // mix in settings and defaults           
            options = options || {};
            lang.mixin(this, options); //update the properties

            // widget node
            this.domNode = srcRefNode;          
            // store localized strings
            this._i18n = i18n;

        },
        // bind listener for button to action
        postCreate: function () {
            this.inherited(arguments);
            var currentWidget = this;
            $(currentWidget.longitude).on("keypress keyup blur", function (event) {
                $(this).val($(this).val().replace(/[^0-9\.-]/g, ''));              
                if ((event.which != 46 || $(this).val().indexOf('.') != -1) && (event.which < 48 || event.which > 57)) {                   
                    var value = $(this).val();
                    if ($.inArray('-', value.split('')) !== 0 && event.which == 45 && (value.length === 0 )) { return true; }
                    event.preventDefault();
                }

            });
            $(currentWidget.lat).on("keypress keyup blur", function (event) {
                $(this).val($(this).val().replace(/[^0-9\.-]/g, ''));
                if ((event.which != 46 || $(this).val().indexOf('.') != -1) && (event.which < 48 || event.which > 57)) {
                    var value = $(this).val();
                    if ($.inArray('-', value.split('')) !== 0 && event.which == 45 && (value.length === 0)) { return true; }
                    event.preventDefault();
                }
            });

            $(currentWidget.xcoordinate).on("keypress keyup blur", function (event) {
                $(this).val($(this).val().replace(/[^0-9\.-]/g, ''));
                if ((event.which != 46 || $(this).val().indexOf('.') != -1) && (event.which < 48 || event.which > 57)) {
                    var value = $(this).val();
                    if ($.inArray('-', value.split('')) !== 0 && event.which == 45 && (value.length === 0)) { return true; }
                    event.preventDefault();
                }

            });
            $(currentWidget.ycoordinate).on("keypress keyup blur", function (event) {
                $(this).val($(this).val().replace(/[^0-9\.-]/g, ''));
                if ((event.which != 46 || $(this).val().indexOf('.') != -1) && (event.which < 48 || event.which > 57)) {
                    var value = $(this).val();
                    if ($.inArray('-', value.split('')) !== 0 && event.which == 45 && (value.length === 0)) { return true; }
                    event.preventDefault();
                }
            });

            
        },

     

        // start widget. called by user
        startup: function () {
            try{
                var currentWidget = this;
            
                // map not defined
                if (!currentWidget.map) {
                    currentWidget.destroy();
                    console.log('GOTOXY::map required');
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
            catch(e)
            {
                console.log(e);
            }
        },
      
        onUnitsChange:function()
        {
            var currentWidget = this;
            if (currentWidget.radPoint.checked) {

                $(currentWidget.DegreesInputForm).show();
                $(currentWidget.MetersInputForm).hide();
            }
            else {
                $(currentWidget.DegreesInputForm).hide();
                $(currentWidget.MetersInputForm).show();
            }
        
        },



        addPointToMap: function () {
            try
            {
                topic.publish('mapClickMode/setCurrent', 'GoToPoint');
                var currentWidget = this;
                require(["esri/symbols/PictureMarkerSymbol"], function (PictureMarkerSymbol) {
                  
                    var lon, lat;
                    if (currentWidget.radPoint.checked) {                       
                        lon = $(currentWidget.longitude).val();
                        lat = $(currentWidget.lat).val();
                    }
                    else {                     
                        lon = $(currentWidget.xcoordinate).val();
                        lat = $(currentWidget.ycoordinate).val();
                    }
                    currentWidget.map.graphics.clear();
                    if (lat == "")
                    {
                        jAlert(currentWidget._i18n.InvalidCoordinatesLabel, currentWidget._i18n.ModuleNameLabel);                      
                        return;
                    }
                    if (lon == "")
                    {                     
                        jAlert(currentWidget._i18n.InvalidCoordinatesLabel, currentWidget._i18n.ModuleNameLabel);
                        return;
                    }
                    var latLongPoint;
                    if (currentWidget.radPoint.checked) {
                        lon = parseFloat($(currentWidget.longitude).val());
                        lat = parseFloat($(currentWidget.lat).val());
                        if (currentWidget.validateLatLonWithInExtent(lon, lat)) {                           
                            jAlert(currentWidget._i18n.CoordinatesValidationMsg, currentWidget._i18n.ModuleNameLabel);
                            return;
                        }
                        latLongPoint = new esri.geometry.Point([lon, lat], currentWidget.map.spatialReference);
                        var webMercPoint = esri.geometry.geographicToWebMercator(latLongPoint);
                        console.log("Input GeoGraphic Point:");
                        console.log(latLongPoint);
                        console.log("Converted Web Mercator Point:");
                        console.log(webMercPoint);
                    }
                    else {
                      
                        lon = parseFloat($(currentWidget.xcoordinate).val());
                        lat = parseFloat($(currentWidget.ycoordinate).val());
                        var webMercPoint = new esri.geometry.Point([lon, lat], new esri.SpatialReference({ wkid: 102100 }));
                        latLongPoint = esri.geometry.webMercatorToGeographic(webMercPoint);
                        console.log("Input Web Mercator Point:");
                        console.log(webMercPoint);
                        console.log("Converted GeoGraphic Point:");
                        console.log(latLongPoint);

                        if (currentWidget.validateLatLonWithInExtent(latLongPoint.x.toFixed(4), latLongPoint.y.toFixed(4))) {                            
                            jAlert(currentWidget._i18n.CoordinatesValidationMsg, currentWidget._i18n.ModuleNameLabel);
                            return;
                        }

                       
                      
                    }
                    
                    currentWidget.map.centerAndZoom(latLongPoint, 8);
                    var symbol = new SimpleMarkerSymbol();
                   
                    var symbol = new PictureMarkerSymbol({ "angle": 0, "xoffset": 0, "yoffset": 12, "type": "esriPMS", "url": "img/green-dot-blink.gif", "contentType": "image/png", "width": 24, "height": 24 });
                    var graphic = new Graphic(latLongPoint, symbol);
                   
                    var font = new Font("15px", Font.STYLE_NORMAL, Font.VARIANT_NORMAL, Font.WEIGHT_BOLDER);

                    currentWidget.map.graphics.add(graphic);

                    // create a text symbol
                    var textSymbol = new TextSymbol(
                      "(" + number.format(lon) + " , " + number.format(lat) + ")",
                      font, new Color([0, 0, 0]));
                    var labelPointGraphic = new Graphic(latLongPoint, textSymbol);
                    // add the label point graphic to the map
                    currentWidget.map.graphics.add(labelPointGraphic);
                    
                });
            }
            catch(e)
            {
                jAlert(e.message, currentWidget._i18n.ModuleNameLabel);
                console.log(e);
            }
           
        },
        btnCloseGoToXYClose:function(e)
        {
            var currentWidget = this;                  
            $(currentWidget.domNode).animate({ "opacity": "hide", top: "-1000px" }, 500);
        },
        
        validateLatLonWithInExtent: function (Longitude, Latitude)
        {
            var currentWidget = this;
            var minLong, minLat, maxLong, maxLat;

            minLong = configOptions.widgets.GotoXY.minLong; 
            minLat = configOptions.widgets.GotoXY.minLat;
            maxLong = configOptions.widgets.GotoXY.maxLong;
            maxLat = configOptions.widgets.GotoXY.maxLat;
            if (minLong <= Longitude && Longitude <= maxLong && minLat <= Latitude && Latitude <= maxLat) {

                return false;

            }
            else {
                return true;
               
            }

        },
     
        btnresetCoordinates: function () {
            topic.publish('mapClickMode/setCurrent', 'GoToPoint');
            var currentWidget = this;
            $(currentWidget.longitude).val('');
            $(currentWidget.lat).val('');
            $(currentWidget.xcoordinate).val('');
            $(currentWidget.ycoordinate).val('');
            currentWidget.map.graphics.clear();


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