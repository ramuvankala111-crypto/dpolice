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
    "dojo/text!emap/BasemapGalleryWidget/templates/BasemapGalleryWidget.html", // template html
    "dojo/i18n!emap/BasemapGalleryWidget/nls/jsapi", // localization
    "dojo/dom-class",
    "dojo/dom-style",
     "esri/dijit/BasemapGallery",
   'xstyle/css!../BasemapGalleryWidget/css/BasemapGalleryWidget.css'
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
    dijitTemplate, i18n,
    domClass, domStyle, BasemapGallery
) {
    var Widget = declare("emap.BasemapGalleryWidget", [_WidgetBase, _TemplatedMixin, Evented], {

        // template HTML
        templateString: dijitTemplate,
        theme: "HomeButton",
        map: null,
        visible: true,
        basemapGallery:null,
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
            currentWidget.createBasemapGallery();
        },
        // start widget. called by user
        startup: function () {
            try {
                var currentWidget = this;

                // map not defined
                if (!currentWidget.map) {
                    currentWidget.destroy();
                    console.log('BasemapGalleryWidget::map required');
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
        createBasemapGallery: function () {
            //manually create basemaps to add to basemap gallery    
            try{
                var currentWidget = this;
           
                var basemaps = [];

                var TopoLayer = new esri.dijit.BasemapLayer({ url: currentWidget.basemapgalleryLayers.topoLayer.Url });
                var TopoBasemap = new esri.dijit.Basemap({
                    layers: [TopoLayer],
                    title: currentWidget.basemapgalleryLayers.topoLayer.title,
                    id: currentWidget.basemapgalleryLayers.topoLayer.id,
                    thumbnailUrl: currentWidget.basemapgalleryLayers.topoLayer.thumbnailImage
                });

                basemaps.push(TopoBasemap);


                var ImgLayer = new esri.dijit.BasemapLayer({ url: currentWidget.basemapgalleryLayers.imageLayer.Url });
                var ImgBasemap = new esri.dijit.Basemap({
                    layers: [ImgLayer],
                    title: currentWidget.basemapgalleryLayers.imageLayer.title,
                    id: currentWidget.basemapgalleryLayers.imageLayer.id,
                    thumbnailUrl: currentWidget.basemapgalleryLayers.imageLayer.thumbnailImage
                });

                basemaps.push(ImgBasemap);


                var streetLayer = new esri.dijit.BasemapLayer({ url: currentWidget.basemapgalleryLayers.streetLayer.Url });
                var streetBasemap = new esri.dijit.Basemap({
                    layers: [streetLayer],
                    title: currentWidget.basemapgalleryLayers.streetLayer.title,
                    id: currentWidget.basemapgalleryLayers.streetLayer.id,
                    thumbnailUrl: currentWidget.basemapgalleryLayers.streetLayer.thumbnailImage
                });

                basemaps.push(streetBasemap);

                currentWidget.basemapGallery = new esri.dijit.BasemapGallery({
                    showArcGISBasemaps: false,
                    basemaps: basemaps,
                    map: currentWidget.map
                }, currentWidget.basemapsNode);
                //$(currentWidget.nodeToAttach).appendChild(currentWidget.basemapGallery);

                currentWidget.basemapGallery.startup();
                currentWidget.basemapGallery.select(currentWidget.basemapgalleryLayers.topoLayer.id);

                // set the current mapClickMode
                topic.subscribe('map/togglebasemap', lang.hitch(this, function (basemapmode) {

                    var currentBaseMap = currentWidget.basemapGallery.getSelected();
                    if (currentBaseMap.id == currentWidget.basemapgalleryLayers.imageLayer.id) {
                        currentWidget.basemapGallery.select(currentWidget.basemapgalleryLayers.topoLayer.id);
                    }
                    else {
                        currentWidget.basemapGallery.select(currentWidget.basemapgalleryLayers.imageLayer.id);
                    }


                }));


                dojo.connect(currentWidget.basemapGallery, "onError", function (error) {
                    console.log(error);

                });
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