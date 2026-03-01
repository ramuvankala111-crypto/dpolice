define([
    'dojo/_base/declare',
    'dijit/_WidgetBase',
    'dijit/_TemplatedMixin',
    'dijit/_WidgetsInTemplateMixin',
    'dojo/_base/lang',
    'dijit/DropDownMenu',
    'dijit/MenuItem',
    'dojo/_base/array',"esri/dijit/OverviewMap",
    'dojox/lang/functional',
    'dojo/text!../Basemaps/templates/Basemaps.html',
    'esri/dijit/BasemapGallery',
    'dojo/i18n!../Basemaps/nls/strings',
     "esri/dijit/Basemap",
     "esri/dijit/BasemapLayer",
      'dojo/topic',
    'dijit/form/DropDownButton',
   
    'xstyle/css!../Basemaps/css/Basemaps.css'
], function (declare, _WidgetBase, _TemplatedMixin, _WidgetsInTemplateMixin, lang, DropDownMenu, MenuItem, array, OverviewMap, functional, template,
    BasemapGallery, i18n, Basemap, BasemapLayer,topic) {

    // main basemap widget
    return declare([_WidgetBase, _TemplatedMixin, _WidgetsInTemplateMixin], {
        templateString: template,
        widgetsInTemplate: true,
        i18n: i18n,
        mode: 'agol',
        title: i18n.title,
        
        postCreate: function () {
            this.inherited(arguments);
            var currentWidget = this;
            //create basemap gallery object
            var basemapGallery = new BasemapGallery({
                showArcGISBasemaps: configOptions.widgets.basemapGallery.showEsriDefaultBasemaps,
                //basemaps: basemaps,
                map: configOptions.CurrentMap
            }, "basemapGallery");

            console.log("basemaps", basemapGallery);
            for (var i = 0; i < basemapGallery.basemaps.length; i++) {
                if (basemapGallery.basemaps[i].title != "Dark Gray Canvas" || basemapGallery.basemaps[i].title != "Light Gray Canvas")
                    basemapGallery.remove(basemapGallery.basemaps[i].id);
            }

            basemapGallery.startup();

         
           
           // check the condition whether show custom basemaps active or not
            if (configOptions.widgets.basemapGallery.showCustomBasemaps) {
                //loop through all the basemap layers and create the basemap for each layer
                array.forEach(configOptions.widgets.basemapGallery.basemaps, function (basemap) {
                    if (basemap.include) {
                        var basemapLayers = [];
                        for (i = 0; i < basemap.url.length; i++) {
                            basemapLayers.push(new esri.dijit.BasemapLayer({
                                url: basemap.url[i]
                            }))
                        }

                        var imageryMap = new esri.dijit.Basemap({
                            layers:basemapLayers,
                            thumbnailUrl: basemap.thumbnailUrl,
                            id: basemap.id,
                            title: currentWidget.i18n[basemap.id] //basemap.title
                        });
                        basemapGallery.add(imageryMap);
                    }
                });
            }

            var mapGMapSat = new Basemap({
                layers: [new BasemapLayer({
                    type: "WebTiledLayer",
                    url: "https://mts2.google.com/vt/lyrs=y&hl=en&gl=ae&x=${col}&y=${row}&z=${level}&s=png",
                    //url:"http://mt0.google.com/vt/lyrs=y&hl=en&x={x}&y={y}&z={z}&s=Ga",
                    copyright: "Google Maps"
                })],
                id: "gmapsat",
                thumbnailUrl: "~/../images/google-satellie.jpg",//"https://maps.ngdc.noaa.gov/viewers/dijits/agsjs/xbuild/agsjs/dijit/images/googlehybrid.png",
                title: i18n.GoogleImageryLabel //"Google Imagery"
            });
            basemapGallery.add(mapGMapSat);

            var googleStreets = new Basemap({
                layers: [new BasemapLayer({
                    type: "WebTiledLayer",
                    //url: "https://mts2.google.com/vt/lyrs=m@186112443&hl=en&src=app&x={col}&y={row}&z={level}&s=Galile&region=ae",
                    url: "https://mts2.google.com/vt/lyrs=m&hl=en&gl=ae&x=${col}&y=${row}&z=${level}&s=png",
                    //url:"http://mt0.google.com/vt/lyrs=y&hl=en&x={x}&y={y}&z={z}&s=Ga",
                    copyright: "Google Maps"
                })],
                id: "gmapstreets",
                thumbnailUrl: "~/../images/google-maps.jpg",//"https://maps.ngdc.noaa.gov/viewers/dijits/agsjs/xbuild/agsjs/dijit/images/googleroad.png",
                title: i18n.GoogleStreetLabel//"Google Streets"
            });
            basemapGallery.add(googleStreets);

            //var googleSatellite = new Basemap({
            //    layers: [new BasemapLayer({
            //        type: "WebTiledLayer",
            //        //url: "https://mts2.google.com/vt/lyrs=m@186112443&hl=en&src=app&x={col}&y={row}&z={level}&s=Galile&region=ae",
            //        url: "https://mts2.google.com/vt/lyrs=s&hl=en&gl=ae&x=${col}&y=${row}&z=${level}&s=png",
            //        //url:"http://mt0.google.com/vt/lyrs=y&hl=en&x={x}&y={y}&z={z}&s=Ga",
            //        copyright: "Google Maps"
            //    })],
            //    id: "gmapsatelite",
            //    thumbnailUrl: "https://maps.ngdc.noaa.gov/viewers/dijits/agsjs/xbuild/agsjs/dijit/images/googlesatellite.png",
            //    title: i18n.GoogleSatelliteLabel//"Google Satellite"
            //});
            //basemapGallery.add(googleSatellite);

           

            basemapGallery.select("gmapstreets");
            
            //topic.subscribe('BirdTrackLayer/AnimatebirdchangeMap', lang.hitch(this, function (obj) {
            //    if(obj.mode=="animate")
            //        basemapGallery.select("gmapstreets");
            //    else
            //        basemapGallery.select("gmapsat");
            //}));


          
        },
        
        startup: function () {
            this.inherited(arguments);

        }
    });
});