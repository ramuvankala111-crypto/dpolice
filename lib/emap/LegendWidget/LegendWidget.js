//emap Legend overwritten to avoid 9.31 map services issues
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
    "esri/dijit/Legend",
    "dijit/_WidgetBase",
    "dijit/a11yclick", // Custom press, release, and click synthetic events which trigger on a left mouse click, touch, or space/enter keyup.
    'xstyle/css!../LegendWidget/css/LegendWidget.css'
    
],
function (
    dom,
    Color,
    Evented,
    declare,
    lang,array,
    topic,
    has, esriNS,Legend,
    _WidgetBase, a11yclick 
) {
    var Widget = declare("emap.LegendWidget", [Legend], {

        //function overwritten to avoid 9.31 map services request going to utility.arcgis.com
        //and Feature layer legend is not supported
        _isSupportedLayerType: function (a) {
            //console.log("supported Layer:");
            //console.log(a);
            return a &&
                ("esri.layers.ArcGISDynamicMapServiceLayer" === a.declaredClass && a.version > 10.01
                    || "esri.layers.ArcGISImageServiceLayer" === a.declaredClass && 10.2 <= a.version
                    || "esri.layers.ArcGISTiledMapServiceLayer" === a.declaredClass && a.version > 10.01
                    //|| "esri.layers.FeatureLayer" === a.declaredClass
                    || "esri.layers.StreamLayer" === a.declaredClass
                    || "esri.layers.KMLLayer" === a.declaredClass
                    || "esri.layers.GeoRSSLayer" === a.declaredClass
                    || "esri.layers.WMSLayer" === a.declaredClass
                    || "esri.layers.CSVLayer" === a.declaredClass) ? !0 : !1
        }

    });
    return Widget;
});