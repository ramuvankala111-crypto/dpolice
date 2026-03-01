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
    "dojo/text!emap/BasicWidgets/templates/BasicWidgets.html", // template html
    "dojo/i18n!emap/BasicWidgets/nls/jsapi", // localization
    "esri/dijit/OverviewMap",
     "esri/layers/ArcGISTiledMapServiceLayer",
      "esri/dijit/Scalebar",
       'esri/dijit/LocateButton',
   'xstyle/css!../BasicWidgets/css/BasicWidgets.css'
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
    dijitTemplate, i18n, OverviewMap, ArcGISTiledMapServiceLayer, Scalebar, LocateButton
    
   
) {
    var Widget = declare("emap.BasicWidgets", [_WidgetBase, _TemplatedMixin, Evented], {

        // template HTML
        templateString: dijitTemplate,
        theme: "HomeButton",
        map: null,
        visible: true,
        overviewMapDijit:null,
        /// <summary>
        /// Constructor function to initialize the class level variables.
        /// </summary>
        /// <param name="options">options containing the values to initialzie the class level variables.</param>  
        /// <param name="srcRefNode">Reference node to which the widget is attached to.</param>
        constructor: function (options,srcRefNode) {
          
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
            try{
                this.inherited(arguments);
                var currentWidget = this;
         
                if(currentWidget.overview)
                {
                    currentWidget.AttachOverviewMap();
                }
                if(currentWidget.homeButton)
                {
                    var initialExtent =currentWidget.map.extent;
                    dojo.create("div", {
                        className: "esriSimpleSliderHomeButton",
                        title: 'Zoom to Full Extent',
                        onclick: function () {
                            if (initialExtent === undefined) {
                                initialExtent = map.extent;
                            }
                            currentWidget.map.setExtent(initialExtent);
                        }
                    }, dojo.query(".esriSimpleSliderIncrementButton")[0], "after");

                }
             
                if(currentWidget.scalebar)
                {
                    var scalebar = new Scalebar({
                        map: currentWidget.map,
                        scalebarUnit: "metric"
                    });
                }
                if(currentWidget.locateNode)
                {
                    var geoLocate = new LocateButton({
                        map: currentWidget.map,
                        'class': 'locate-button'
                    }, this.locateNode1);
                }
            }
            catch (e) {
                console.log(e);
            }
         
        },
        /// <summary>
        /// This method is used to create the overview map
        /// </summary>
       
        createOverviewMap: function (basemap)
        {
            var currentWidget = this;
            currentWidget.overviewMapDijit = new OverviewMap({
                map: currentWidget.map,
                baseLayer: basemap,
                attachTo: "bottom-right",
                color: "#D84E13",
                visible: true

            });
            currentWidget.overviewMapDijit.startup();
        },
        /// <summary>
        /// This method is used to attach the overview map 
        /// </summary>
        AttachOverviewMap:  function () {
                var currentWidget = this;
                var basemap = new ArcGISTiledMapServiceLayer(configOptions.basemapUrlVector);
                    currentWidget.createOverviewMap(basemap);
                    currentWidget.overviewMapDijit.hide();

                // set the current mapClickMode
                    topic.subscribe('BasicWidgets/toggleOverview', lang.hitch(this, function (mode) {
                       
                        console.log(overviewMapDijit);
                        if (overviewMapDijit.visible)
                            overviewMapDijit.hide();
                        else
                            overviewMapDijit.show();
                    }));

                
        },
       
        // start widget. called by user
        startup: function () {
            try {
                var currentWidget = this;

                // map not defined
                if (!currentWidget.map) {
                    currentWidget.destroy();
                    console.log('BasicWidgets::map required');
                }
                // when map is loaded
                if (currentWidget.map.loaded) {
                    currentWidget._init();
                } else {
                    on.once(currentWidget.map, "load", lang.hitch(this, function () {
                        currentWidget._init();
                    }));
                }


                var validExtent = currentWidget.map.extent;
                var initExtent = currentWidget.map.extent;
                var flag = false;

                var maxExtent = initExtent;
                var flag = false;
                var buffer = 10;
                
             
                
            }
            catch (e) {
                console.log(e);
            }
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