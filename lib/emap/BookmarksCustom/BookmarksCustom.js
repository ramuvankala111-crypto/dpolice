define([
    "dojo/_base/declare",
    "dojo/_base/lang",
    "dojo/topic",
    "dijit/_WidgetBase",
    "dijit/_TemplatedMixin",
    'dijit/_WidgetsInTemplateMixin',
    "dojo/i18n!emap/BookmarksCustom/nls/jsapi", // localization   
    'esri/dijit/Bookmarks',
    "esri/tasks/PrintTask",
    "esri/tasks/PrintParameters",
    "esri/geometry/Extent",
    "esri/SpatialReference",
	'dojo/json',
	'dojo/cookie',
    'dojo/query',
     "dojo/text!emap/BookmarksCustom/templates/BookmarksCustom.html",
   'xstyle/css!../BookmarksCustom/css/BookmarksCustom.css'
],
function (
    declare,
    lang, topic,
    _WidgetBase, _TemplatedMixin, _WidgetsInTemplateMixin,
    i18n,
    Bookmarks, PrintTask, PrintParameters, Extent, SpatialReference, json, cookie, query, template
) {
    var Widget = declare("emap.BookmarksCustom", [_WidgetBase, _TemplatedMixin, _WidgetsInTemplateMixin], {

        // template HTML
        widgetsInTemplate: true,
        templateString: template,
        theme: "HomeButton",
        map: null,
        visible: true,
        storageName: 'esrijsapi_mapmarks',
        useLocalStorage: null,
        bookmarks: null,
        nodeToAttach: null,
        printTaskUrl: "",
        //storageName: null,
        totBookmarks: [],
        currentWidget: null,
        parentWidget: null,
        isCloseBtnClick: false,
        satelliteImageLayer: null,
        colourBasemapLayer: null,
        greyscaleMapLayer: null,
        satelliteImageLayerId: "MAFPOrthoImagery",
        colourBasemapLayerId: "AlMoujBasemap",
        greyscaleMapLayerId: "GrayscaleBasemap",
        baseMapsLookupDict: {
            "eMapSatelliteMap": "Satellite",
            "eMapStreetsMap": "Streets",
            "eMapStreets": "Streets",
            "eMapVectorBaseMap": "Topo"
        },
        SLIDER_POS_FLD_NAME: "SLIDER_POS",
        TIME_STOPS_FLD_NAME: "TIME_STOPS",
        currentBM:"",
        // lifecycle: 1
        constructor: function (options, srcRefNode) {

            // mix in settings and defaults           
            options = options || {};
            this.nodeToAttach = srcRefNode
            declare.safeMixin(this, options);
            // store localized strings
            this._i18n = i18n;
            useLocalStorage = this.supports_local_storage();
            storageName = 'esrijsapi_mapmarks';

        },
        // bind listener for button to action
        postCreate: function () {
            try {
                currentWidget = this;
                this.inherited(arguments);
                parentWidget = currentWidget;
                //$(".add-bookmark").live("click", function () {
                //    currentWidget.usr && currentWidget.usr.value && (currentWidget.usr.value = "");
                //    currentWidget.desc && currentWidget.desc.value && (currentWidget.desc.value = "");
                //});

                $(".add-bookmark").on("click", function () {
                    currentWidget.usr && currentWidget.usr.value && (currentWidget.usr.value = "");
                    currentWidget.desc && currentWidget.desc.value && (currentWidget.desc.value = "");
                });

                currentWidget.colourBasemapLayer = currentWidget.map.getLayer(currentWidget.colourBasemapLayerId);
                currentWidget.satelliteImageLayer = currentWidget.map.getLayer(currentWidget.satelliteImageLayerId);
                currentWidget.greyscaleMapLayer = currentWidget.map.getLayer(currentWidget.greyscaleMapLayerId);

                //this.bookmark = new esri.dijit.Bookmarks({
                //    map: this.map,
                //    bookmarks: [],
                //    editable: true
                //}, this.nodeToAttach);

                //// Save new bookmarks in local storage, fall back to a cookie
                //// If a cookie is used, it expires after a week
                //this.connect(this.bookmarks, 'onEdit', 'setBookmarks');
                //this.connect(this.bookmarks, 'onRemove', 'setBookmarks');


                currentWidget.loadStoredBookmarks();
                currentWidget.initSlick();
                $('.variable').on('click', 'span.close-bookmark', currentWidget._closeSelectedBM);
                //$('.variable').on('click', 'img.bookmark-img', currentWidget._showSelectedBM);


            } catch (e) {
                console.log(e);
            }

        },
        setBookmarks: function () {
            cookie('bookmarkItems', json.stringify(this.bookmarks.toJson()), {
                expires: 365
            });
        },
        _export: function () {
            return json.stringify(this.bookmarks.toJson());
        },
        supports_local_storage: function () {
            try {
                return 'localStorage' in window && window['localStorage'] !== null;
            } catch (e) {
                console.log(e);
                return false;
            }
        },
        getBasemap: function () {
            var currentWidget = this;
            var basemap = currentWidget.map.getBasemap();
            return currentWidget.baseMapsLookupDict[basemap];
        },
        _addBookmark: function () {
            var currentWidget = this;
            if (currentWidget.currentBM != "")
            {
                topic.publish("bookmark/restoreBM", currentWidget.currentBM);
                currentWidget.currentBM = "";
                return;
            }
            var bmName = currentWidget.usr.value;
            var bmDesc = currentWidget.desc.value;
            //var curBMJson = currentWidget.map.extent;
            var curBMJson = {};
            curBMJson.extent = currentWidget.map.extent;
            curBMJson.spatialReference = currentWidget.map.spatialReference;
            curBMJson.layerSettings = [];
           // curBMJson.selectedCommunity = curCommunity; // the current community is in initmap.js
            var basemap = currentWidget.getBasemap();

            if ("undefined" !== typeof (currentWidget.satelliteImageLayer) &&
                null !== currentWidget.satelliteImageLayer &&
                currentWidget.baseMapsLookupDict["eMapSatelliteMap"] == basemap) {
                curBMJson.layerSettings.push({
                    "name": currentWidget.satelliteImageLayerId, "visible": currentWidget.satelliteImageLayer.visible,
                    "sliderpos": currentWidget.satelliteImageLayer.hasOwnProperty(currentWidget.SLIDER_POS_FLD_NAME) ?
                        currentWidget.satelliteImageLayer[currentWidget.SLIDER_POS_FLD_NAME] : "",
                    "timestops": currentWidget.satelliteImageLayer.hasOwnProperty(currentWidget.TIME_STOPS_FLD_NAME) ?
                        currentWidget.satelliteImageLayer[currentWidget.TIME_STOPS_FLD_NAME] : [],
                    "layerinfo": currentWidget.satelliteImageLayer.layerInfos,
                    "visiblelayers": currentWidget.satelliteImageLayer.visibleLayers,
                    "communityname": curBMJson.selectedCommunity
                });
            }

            if ("undefined" !== typeof (currentWidget.colourBasemapLayer) &&
               null !== currentWidget.colourBasemapLayer) {
                curBMJson.layerSettings.push({
                    "name": currentWidget.colourBasemapLayerId, "visible": currentWidget.colourBasemapLayer.visible,
                    "layerinfo": currentWidget.colourBasemapLayer.layerInfos,
                    "visiblelayers": currentWidget.colourBasemapLayer.visibleLayers
                });
            }

            if ("undefined" !== typeof (currentWidget.greyscaleMapLayer) &&
              null !== currentWidget.greyscaleMapLayer) {
                curBMJson.layerSettings.push({
                    "name": currentWidget.greyscaleMapLayerId, "visible": currentWidget.greyscaleMapLayer.visible,
                    "layerinfo": currentWidget.greyscaleMapLayer.layerInfos,
                    "visiblelayers": currentWidget.greyscaleMapLayer.visibleLayers
                });
            }
            curBMJson.basemap = currentWidget.getBasemap();
            map = currentWidget.map;
            //console.log(dojo.toJson(currentWidget.map.extent)); // By Rajesh

            var d = new Date();
            var h = d.getHours();
            var m = d.getMinutes();
            var s = d.getSeconds();
            var uniquenum = h + m + s;
            //curBMJson.name = bmName;
            //curBMJson.image = dataUrl;
            //curBMJson.id = bmName + uniquenum;
            curBMJson.id = Number(d);

            //if (CurrentActiveTab == "masterPlan") {
            //    currentWidget.currentBM = curBMJson.id;
            //    topic.publish("bookmark/saveBM", curBMJson.id);
            //}

            //if (CurrentActiveTab == "customView") {
            //    currentWidget.currentBM = curBMJson.id;
            //    topic.publish("bookmark/savecustBM", curBMJson.id);
            //}
            


            currentWidget.getMapImage(bmName, curBMJson);
        },
        // connections/subscriptions will be cleaned up during the destroy() lifecycle phase

        getMapImage: function (bmName, curBMJson) {
            var currentWidget = this;
            $(".overlay").css("display", "block");
            var url = 'https://sampleserver6.arcgisonline.com/arcgis/rest/services/Utilities/PrintingTools/GPServer/Export%20Web%20Map%20Task';
            var printTask = new PrintTask(url);
            var params = new PrintParameters();
            params.map = currentWidget.map;
            printTask.execute(params, function (result) {
                //console.log(result);// By Rajesh
                var imgurl = result.url.replace(/^http:\/\//i, 'https://');
                currentWidget.toDataURL(imgurl, function (dataUrl) {

                    var d = new Date();
                    var h = d.getHours();
                    var m = d.getMinutes();
                    var s = d.getSeconds();
                    var uniquenum = h + m + s;
                    //$(".variable").append("<div id=" + bmName + uniquenum + "><span id=c"+ bmName + uniquenum+" class='close-bookmark glyphicon glyphicon-remove'></span><img src=" + dataUrl + "><p>" + bmName + "</p></div>");

                    curBMJson.name = bmName;
                    curBMJson.image = dataUrl;
                    //curBMJson.id = bmName + uniquenum;
                    curBMJson.id = Number(d);

                    //Re initialize 
                    $('.variable').slick('unslick');

                    //save the data to local storage
                    currentWidget.saveBookmark(curBMJson);
                    currentWidget.initSlick();

                    $(".overlay").css("display", "none");
                })
            },
            function (error) {
                console.log(error);
                $(".overlay").css("display", "none");
            });
        },
        toDataURL: function (src, callback, outputFormat) {
            var img = new Image();
            img.crossOrigin = 'Anonymous';
            img.onload = function () {
                var canvas = document.createElement('CANVAS');
                var ctx = canvas.getContext('2d');
                var dataURL;
                canvas.height = this.naturalHeight;
                canvas.width = this.naturalWidth;
                ctx.drawImage(this, 0, 0);
                dataURL = canvas.toDataURL(outputFormat);
                callback(dataURL);
            };
            img.src = src;
            if (img.complete || img.complete === undefined) {
                img.src = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==";
                img.src = src;

            }
        },
        loadStoredBookmarks: function () {
            // Look for stored bookmarks 
            var bmJSON;
            parentWidget.totBookmarks = [];
            if (useLocalStorage) {
                bmJSON = window.localStorage.getItem(parentWidget.storageName);
            } else {
                bmJSON = dojo.cookie(parentWidget.storageName);
            }
            // Load bookmarks 

            if (bmJSON && bmJSON != 'null' && bmJSON.length > 4) {

                var bmarks = dojo.fromJson(bmJSON);
                //$(".variable").find('.clsbm').remove();
                $("div.clsbm").remove();
                dojo.forEach(bmarks, function (bm) {
                    //Add each bookmark to array element
                    parentWidget.totBookmarks.push(bm);
                    var bmId = bm.id.toString().replace(" ", "_");
                    //bookmark.addBookmark(b);
                    //$(".variable").append("<div class='clsbm' id=" + bm.id + "><span id=c" + id + " class='close-bookmark glyphicon glyphicon-remove' onclick='_closeSelectedBM(\"" + id + "\"); return false;'></span><img src=" + bm.image + "><p>" + bm.name + "</p></div>");

                    $(".variable").append("<div class='clsbm' id=" + bmId + "><span id=c_" + bmId + " class='close-bookmark glyphicon glyphicon-remove'></span><img class='bookmark-img' src=" + bm.image + "><p>" + bm.name + "</p></div>");
                    dojo.connect(dojo.byId(bmId), 'onclick', function (evt) {
                        var bookmarkId = bmId;
                        evt["BookmarkId"] = bookmarkId;
                        parentWidget._showSelectedBM(evt);
                    });

                    //dojo.connect(dojo.byId(bm.id), 'onclick', parentWidget._showSelectedBM);
                    //dojo.connect(dojo.byId("c" + bm.id), 'onclick', parentWidget._closeSelectedBM);
                });
            }

        },

        initSlick: function () {
            $(".variable").slick({
                slidesToShow: 1,
                slidesToScroll: 1,
                dots: false,
                infinite: false,
                variableWidth: true

            });

        },

        saveBookmark: function (saveBM) {

            parentWidget.totBookmarks.push(saveBM);
            window.localStorage.removeItem(parentWidget.storageName);
            window.localStorage.setItem(parentWidget.storageName, JSON.stringify(parentWidget.totBookmarks));           
            parentWidget.loadStoredBookmarks();            
        },

        _showSelectedBM: function (evt) {
            currentWidget = evt.target;
            console.log();
            //if (parentWidget.isCloseBtnClick) {
            //    parentWidget.isCloseBtnClick = false;
            //    return;
            //}
            var selectedBookMarkId = evt["BookmarkId"];
            $(".slick-track>div.active").removeClass("active");
            $(currentWidget).addClass("active");
            dojo.forEach(parentWidget.totBookmarks, function (bm) {
                if (bm.id == selectedBookMarkId) {
                    var startExtent = new Extent(bm.extent.xmin, bm.extent.ymin,
							bm.extent.xmax, bm.extent.ymax,
                                       new SpatialReference(bm.spatialReference));
                    parentWidget.map.setExtent(startExtent);
                    topic.publish("bookmark/setBasemap", bm.basemap);
                    topic.publish("bookmark/setCommunity", bm.selectedCommunity);
                    topic.publish("bookmark/restoreBM", selectedBookMarkId);

                    try {
                        var index = -1;
                        parentWidget.baseMapsLookupDict["eMapSatelliteMap"] == bm.basemap && bm.layerSettings
                            && -1 < (index = bm.layerSettings.findIndex(function (item) {
                                return item["name"] == parentWidget.satelliteImageLayerId;
                            })) && bm.layerSettings[index].hasOwnProperty("timestops")
                            && bm.layerSettings[index].hasOwnProperty("sliderpos")
                            && topic.publish("bookmark/setTimeslider", bm.layerSettings[index]);


                    }
                    catch (er) {
                        console.log(er);
                    }
                }
            });
        },
        _closeSelectedBM: function (bookmarkId) {
            currentWidget = this;
            parentWidget.isCloseBtnClick = true;
            $(this).removeClass("close-bookmark glyphicon glyphicon-remove");
            //$(this).remove();
            $(this).parent().remove();
            var index = -1;
            var remObj = -1;
            for (var i = parentWidget.totBookmarks.length - 1; i >= 0; --i) {
                var closeid = "c_" + parentWidget.totBookmarks[i].id;
                if (closeid == currentWidget.id) {
                    parentWidget.totBookmarks.splice(i, 1);
                    window.localStorage.removeItem(parentWidget.storageName);
                    if (0 == parentWidget.totBookmarks.length) {
                        parentWidget.totBookmarks = [];
                        $('.variable').slick('unslick');
                        parentWidget.loadStoredBookmarks();
                    }
                    else {
                        window.localStorage.setItem(parentWidget.storageName, JSON.stringify(parentWidget.totBookmarks));
                        $('.variable').slick('unslick');
                        parentWidget.loadStoredBookmarks();
                        parentWidget.initSlick();
                    }
                    break;                   
                }
            }

           // topic.publish("bookmark/removeBM", currentWidget.currentBM);

           // window.localStorage.removeItem("MasterPlan_" + parentWidget.totBookmarks[i].id);
            //window.localStorage.removeItem(parentWidget.storageName);
            //window.localStorage.removeItem(parentWidget.storageName);
          

            //dojo.forEach(parentWidget.totBookmarks, function (bm) {
            //    index++;
            //    var closeid="c"+bm.id;
            //    if (closeid == currentWidget.id) {
            //        remObj = index;
            //    }
            //});
            //if (remObj!==-1) {
            //    parentWidget.totBookmarks.splice(remObj,1)
            //    window.localStorage.setItem(parentWidget.storageName, JSON.stringify(parentWidget.totBookmarks));
            //    //Re initialize 
            //    $('.variable').slick('unslick');
            //    parentWidget.loadStoredBookmarks();
            //    parentWidget.initSlick();
            //}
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
            parentwidt = currentWidget;
        },
    }

);
    return Widget;
});