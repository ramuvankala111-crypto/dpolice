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
    "dojo/text!emap/SearchBar/templates/SearchBar.html", // template html
    "dojo/text!emap/SearchBar/templates/SearchBarResults.html", // template html
    "dojo/i18n!emap/SearchBar/nls/strings", // localization
    "dojo/dom-class",
    "dojo/dom-style",
    "dojo/_base/array",
    "dojo/data/ItemFileReadStore",
    "dojox/grid/DataGrid",
    "esri/tasks/FindTask",
    "esri/tasks/FindParameters",
     "esri/symbols/SimpleMarkerSymbol",
    "esri/symbols/SimpleLineSymbol",
    "esri/symbols/SimpleFillSymbol",
    "esri/dijit/PopupTemplate",
     "esri/tasks/query",
    "esri/tasks/QueryTask", "esri/tasks/IdentifyTask", "esri/tasks/IdentifyParameters", 'dojo/topic',
    "esri/InfoTemplate", 'esri/graphic',"dijit/registry","dijit/Dialog", "dijit/form/TextBox", "dijit/form/Button",
    
   'xstyle/css!../SearchBar/css/SearchBar.css',
   //'xstyle/css!dojox/grid/enhanced/resources/claro/EnhancedGrid.css',
   //'xstyle/css!dojox/grid/enhanced/resources/EnhancedGrid_rtl.css'
    
],
function (
    dom,
    Color,
    Evented,
    declare,
    lang,
    has, esriNS,
    _WidgetBase, a11yclick, _TemplatedMixin,_WidgetsInTemplateMixin,
    on,
    Deferred,
    dijitTemplate,SearchBarResultsTemplate, i18n,
    domClass, domStyle, arrayUtils, ItemFileReadStore,DataGrid,
    FindTask,FindParameters,
    SimpleMarkerSymbol,SimpleLineSymbol,SimpleFillSymbol,
    PopupTemplate, Query, QueryTask, IdentifyTask, IdentifyParameters,topic, InfoTemplate, Graphic,registry
) {
    var Widget = declare("emap.SearchBar", [_WidgetBase, _TemplatedMixin, Evented], {

        // template HTML
        templateString: dijitTemplate,
        theme: "HomeButton",
        map: null,
        visible: true,
        SearchResultsWidget: null,
        findTaskURL: null,
        findTaskLayerIds: null,
        findTaskSearchFields:null,
        pointSymbol: null,
        polylineSymbol: null,
        polygonSymbol: null,
        gsvc:null,
        // lifecycle: 1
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
           
            this.inherited(arguments);
            this.createGraphicSymbols();
        },
        /* this method is used to create the graphic sysbols for the map */
        createGraphicSymbols: function () {
            try {
                var currentWidget = this;
                var infoSymbol = new esri.symbol.PictureMarkerSymbol({
                    "angle": 0,
                    "xoffset": 0,
                    "yoffset": 12,
                    "type": "esriPMS",
                    "url": "img/blue-dot-blink.gif",
                    "contentType": "image/png",
                    "width": 24,
                    "height": 24
                });

                currentWidget.pointSymbol = infoSymbol; //new SimpleMarkerSymbol(new SimpleMarkerSymbol().setStyle("esriSMSCircle").setColor(new Color([252, 13, 216, 150])).setSize("10"));
                currentWidget.polylineSymbol = new SimpleLineSymbol(SimpleLineSymbol.STYLE_SOLID, new Color([252, 13, 216]), 3);
                currentWidget.polygonSymbol = new SimpleFillSymbol(SimpleFillSymbol.STYLE_SOLID, new SimpleLineSymbol(SimpleLineSymbol.STYLE_SOLID, new Color([114, 56, 102]), 2), new Color([252, 13, 216, 125]));
            }
            catch (e) {
                console.log(e);
            }
        },
        // start widget. called by user
        startup: function () {
         
            var currentWidget = this;
            currentWidget.SearchResultsWidget = SearchBarResultsDijit({ map: currentWidget.map, nls: this._i18n }).placeAt(currentWidget.resultsNodeParent, 'last');
            

            // map not defined
            if (!currentWidget.map) {
                currentWidget.destroy();
                console.log('SearchBar::map required');
            }
            // when map is loaded
            if (currentWidget.map.loaded) {
                currentWidget._init();
            } else {
                on.once(currentWidget.map, "load", lang.hitch(this, function () {
                    currentWidget._init();
                }));
            }
            require(["dojo/dnd/Moveable"],
                 function (Moveable) {
                     var dnd = new Moveable(currentWidget.SearchResultsWidget.domNode, { skip: true, handle: currentWidget.SearchResultsWidget.SearchResultsWindowHeader });
                 });

          

        },
        // connections/subscriptions will be cleaned up during the destroy() lifecycle phase
        destroy: function () {
            this.inherited(arguments);
        },
        goToLocation: function (strAction, id, layerid) {

            //alert(strAction);
            

            var currentWidget = this;
            var features, feature, featureExtent, highlightSymbol, ptCentroid;
            try {
               
               // currentWidget.map.graphics.clear();
                var query = new Query();
                var url = currentWidget.config.findTaskURL + "/" + layerid;

                var queryTask = new QueryTask(url);
                query.where = currentWidget.config.primarykeyColumn + " = " + id.toString();
                // query.outSpatialReference = {wkid:}; //currentWidget.map.spatialReference;  //{ wkid: lngSpaRefWKID };
                query.returnGeometry = true;
                query.outFields = ["*"];
                queryTask.execute(query, function (results) {
                   
                    features = results.features;
                    feature = features[0];
                    currentWidget.map.infoWindow.hide();
                    currentWidget.map.graphics.clear();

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

                    currentWidget.map.graphics.add(new Graphic(feature.geometry, highlightSymbol));

                    // Raj: it is a Zoom Command zoom only otherwise identify and then zoom
                    if (strAction == "zoom") 
                    {                       
                        currentWidget.map.centerAndZoom(ptCentroid, 4); //Raj: latest api method to zoom center
                    }
                    else if (strAction == "identify")
                    {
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
                   
                    //close results window
                    currentWidget.SearchResultsWidget.showhidePanel($(currentWidget.SearchResultsWidget.pnlSearchResultsBody), $(currentWidget.SearchResultsWidget.SearchResultsWindowIcon));
                });

            }
            catch (e) {
                console.log(e);
            }
        },
        identifyRow: function (id,layerid) {
            this.goToLocation("identify", id, layerid);
        },
        zoomRow: function (id,layerid) {
            this.goToLocation("zoom", id, layerid);
        },
        /* ---------------- */
        /* Public Events */
        /* ---------------- */
        // home
        // load
        /* ---------------- */
        /* Public Functions */
        /* ---------------- */
        home: function () {
           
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
  
        //############################################################################################
        //Search Bar Functions
        //############################################################################################
        _btnSearchClick: function (e) {
           
            var currentWidget = this;
            topic.publish('mapClickMode/setCurrent', 'SearchFacility');
            $(currentWidget.myDialog).show();


            if ($(currentWidget.txtSearchTextBox).val() == "")
            {
                //currentWidget.showgrowlMessage("Enter search string", "warning");
                jAlert(currentWidget._i18n.FacilityNameLabel, currentWidget._i18n.ModuleNameLabel);
                return;
            }
            currentWidget.doFind();
           
            //$(currentWidget.pnlSearch).css("display", "none");
        },
        //showgrowlMessage: function (message, type) {
        //    try {
        //        $.growl("<br><strong>" + message + "<strong>", {
        //            animate: {
        //                enter: 'animated zoomInDown',
        //                exit: 'animated zoomOutUp'
        //            },
        //            offset: {
        //                x: 40,
        //                y: 80
        //            },
        //            type: type
        //        });
        //    }
        //    catch (e) {
        //        alert(e);
        //    }
        //},

       

        doFind: function () {
            try {
              
                var currentWidget = this;
                //Create the find parameters
                findParams = new FindParameters();
                findParams.returnGeometry = true;
                findParams.layerIds = currentWidget.config.findTaskLayerIds;//configOptions.findTaskLayerIds;
                findParams.searchFields = currentWidget.config.findTaskSearchFields; //configOptions.findTaskSearchFields;
                findParams.outSpatialReference = currentWidget.map.spatialReference;

                //Set the search text to the value in the box
            
                $(currentWidget.SearchResultsWidget.SearchGridDiv).empty();
                findParams.searchText = currentWidget.txtSearchTextBox.value;
                //Create Find Task using the URL of the map service to search
                findTask = new FindTask(currentWidget.config.findTaskURL);
                $(currentWidget.SearchResultsWidget.pnlSearchResults).hide();
                findTask.execute(findParams, function (results) { currentWidget.displayGrid(results); });
              
            } catch (e) {
                console.log(e);
            }
        },
      
        zoomToSearchResults: function (resultgeometries) {
            var currentWidget = this;
            currentWidget.gsvc.union(resultgeometries, function (resultGeometry) {
                currentWidget.map.setExtent(resultGeometry.getExtent().expand(2));
                console.log(resultGeometry.getExtent());
            }, function (error) {
                console.log(error);
            })
        },
        displayGrid:function(results)
        {
            
            var currentWidget = this;
            require([
              "dojo/_base/array", "dojo/_base/declare", "dgrid/OnDemandGrid", "dgrid/Selection", "dojo/store/Memory", "dgrid/extensions/Pagination"
            ], function (
                      array, declare, Grid, Selection, Memory, Pagination
                  ) {
              
                    var infoSymbol, items, graphic, data;

                    //This function works with an array of FindResult that the task returns
                    currentWidget.map.graphics.clear();
                    if (results.length == 0)
                    {
                        jAlert(currentWidget._i18n.NoResultsFoundLabel, currentWidget._i18n.ModuleNameLabel);
                        return;
                    }
                    //symbology for graphics
                    
                    var dataForGrid = [];
                  
                    var intFeatCnt = results.length;
                    var resultGeometriesArray = [];
                    var symbol;
                    $(currentWidget.SearchResultsWidget.totSelFeatCnt).text(currentWidget._i18n.TotalSearchRecordsLabel + intFeatCnt.toString());
                //Build an array of attribute information and add each found graphic to the map
                    var strData = "LayerName,LayerId,FieldName,FieldValue\r\n";
                    dojo.forEach(results, function (result) {
                        
                        var graphic = result.feature;
                        strData = strData + result.layerName + "," + result.layerId + "," + result.foundFieldName + "," + result.value + "\r\n";
                        dataForGrid.push({ "layername": result.layerName, "layerid": result.layerId, "fieldName": result.foundFieldName, "fieldValue": result.value, "OBJECTID": result.feature.attributes["Object Id"] });
                        
                        switch (graphic.geometry.type) {
                            case "point":                             
                                symbol = currentWidget.pointSymbol;
                                break;
                            case "polyline":                                
                                symbol = currentWidget.polylineSymbol;
                                break;
                            case "polygon":                            
                                symbol = currentWidget.polygonSymbol;
                                break;
                        }
                      
                        currentWidget.map.graphics.add(new Graphic(result.feature.geometry, symbol));
                        resultGeometriesArray.push(result.feature.geometry);
                    });
                  
                    currentWidget.zoomToSearchResults(resultGeometriesArray);
                    currentWidget.SearchResultsWidget.data = strData;
                    var searchGrid = declare([Grid, Selection, Pagination]);
                    var columns = new Array();
                    
                    var fieldzoom = { label: currentWidget._i18n.ZoomLabel, field: currentWidget.config.primarykeyColumn, formatter: currentWidget.makeZoomButton };
                    var fieldIdentify = { label: currentWidget._i18n.IdentifyLabel, field: currentWidget.config.primarykeyColumn, formatter: currentWidget.makeIdentifyButton };
                    columns.push(fieldzoom);
                    columns.push(fieldIdentify);
                   
                    var displayFields = [
                                            { label: 'LAYER NAME', 'field': 'layername', 'width': '150px' ,sortable:true}
                                           , { label: 'LAYER ID', 'field': 'layerid', 'width': '100px', sortable: true },
                                           , { label: 'FIELD NAME', 'field': 'fieldName', 'width': '100px', sortable: true },
                                           , {label: 'FIELD VALUE', 'field': 'fieldValue', 'width': '100px',sortable:true }


                    ];
                

                    columns.push(currentWidget.config.displayFieldsFormat.field1);
                    columns.push(currentWidget.config.displayFieldsFormat.field2);
                    columns.push(currentWidget.config.displayFieldsFormat.field3);
                    columns.push(currentWidget.config.displayFieldsFormat.field4);

                    //columns.push(displayFields[0]);
                    //columns.push(displayFields[1]);
                    //columns.push(displayFields[2]);
                    //columns.push(displayFields[3]);


                    //restrict sorting to the state name field
                    for (var i = 0; i < columns.length; i++) {
                        if (i >= 2) {
                            columns[i].sortable = true;
                        } else {
                            columns[i].sortable = false;
                        }
                    }
                 
                    grid = new searchGrid({
                        bufferRows: Infinity,
                      
                        columns: columns,
                        pagingLinks: 1,
                        pagingTextBox: false,
                        firstLastArrows: true,
                        rowsPerPage:10,                       
                        loadingMessage: currentWidget._i18n.loadingMessageLabel,
                        noDataMessage: currentWidget._i18n.noDataMessageLabel
                    }, currentWidget.SearchResultsWidget.SearchGridDiv);
                  
                    var memStore = new Memory({ data: dataForGrid });
                    grid.set("store", memStore);

                   
                    var layerid = "";
                    grid.on(".dgrid-row:click", function (event) {
                        
                        var row = grid.row(event);
                        layerid=row.data.layerid;
                    });
                
                    grid.on(".field-" + currentWidget.config.primarykeyColumn + ":click", function (e) {
                        try {

                            // retrieve the ObjectId when someone clicks on the magnifying glass
                            if (e.target.src) //Raj:if it is a link then only process
                                {
                                    if (e.target.src.indexOf("zoom.png") > 0) {
                                        currentWidget.zoomRow(e.target.alt, layerid);
                                    }
                                    else if (e.target.src.indexOf("identify.png") > 0) {
                                        currentWidget.identifyRow(e.target.alt, layerid);
                                    }
                            }
                        } catch (e) {

                            console.log(e);
                        }
                       
                    });
                    $(currentWidget.SearchResultsWidget.SearchResultsWindowIcon).removeClass("panel-collapsed");
                    $(currentWidget.SearchResultsWidget.SearchResultsWindowIcon).parents('.panel').find('.panel-body').slideDown();
                    $(currentWidget.SearchResultsWidget.SearchResultsWindowIcon).find('img').attr("src", "img/arrow_down.png");
                    $(currentWidget.SearchResultsWidget.pnlSearchResults).css("width", "510px");
                    $(currentWidget.SearchResultsWidget.pnlSearchResults).animate({ "opacity": "show", top: "115" }, 500);
            });          
        },
        formatInfowindowContent: function (result) {
            var popup = null;
           
                var currentWidget = this;               
                var fieldInfos = [];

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
                       // title: "search results",
                        fieldInfos: fieldInfos,
                        // showAttachments: (layer.hasAttachments)
                    });
                }
           
            return popup;

        },       
        makeIdentifyButton: function (id) {
            var currentWidget = this;
           
            //set the feature 'id' as the alt value for the image so that it can be used to query below
            var zBtn = "<div data-dojo-type='dijit/form/Button'><img src='../images/identify.png' alt='" + id + "'";
            zBtn = zBtn + "title='Identify' width='18' height='18'></div>";

            return zBtn;
        },      
        makeZoomButton: function (id) {
           
            var currentWidget = this;
            //set the feature 'id' as the alt value for the image so that it can be used to query below
            var zBtn = "<div data-dojo-type='dijit/form/Button'><img src='../images/zoom.png' alt='" + id + "'";
            zBtn = zBtn + "title='Zoom' width='18' height='18'></div>";
            return zBtn;
        },


});

   
    // Search Bar result dijit
    var SearchBarResultsDijit = declare("emap.dijit.SearchBarResults",[_WidgetBase, _TemplatedMixin, _WidgetsInTemplateMixin], {
        widgetsInTemplate: true,
        templateString: SearchBarResultsTemplate,
        url: null,
        data: null,
        map: null,
        nls: null,
        
        constructor: function (options)
        {
            lang.mixin(this, options);
        },
        postCreate: function () {          
            this.inherited(arguments);
        },
        _btncloseSearchResultsClick: function (e) {

            var currentWidget = this;
            $(currentWidget.pnlSearchResults).animate({ "opacity": "hide", top: "115" }, 500);
            currentWidget.map.graphics.clear();
            currentWidget.map.infoWindow.hide();

        },
      
        _SearchResultsWindowIconClick:function(e)
        {
            try{
                var currentWidget = this;
                var $WindowIcon = $(currentWidget.SearchResultsWindowIcon);

                if (!$WindowIcon.hasClass('panel-collapsed')) {
                    $WindowIcon.parents('.panel').find('.panel-body').slideUp();
                    $WindowIcon.addClass('panel-collapsed');
                    //$WindowIcon.find('i').removeClass('glyphicon-chevron-up').addClass('glyphicon-chevron-down');
                    $WindowIcon.find('img').attr("src", "img/arrow_up.png");
                    $(currentWidget.pnlSearchResults).css("width", "200px");
                } else {
                    $WindowIcon.parents('.panel').find('.panel-body').slideDown();
                    $WindowIcon.removeClass('panel-collapsed');
                    // $WindowIcon.find('i').removeClass('glyphicon-chevron-down').addClass('glyphicon-chevron-up');
                    $WindowIcon.find('img').attr("src", "img/arrow_down.png");
                    $(currentWidget.pnlSearchResults).css("width", "510px");
                }
            }
            catch (e) {
                console.log(e);
            }
        },

        showhidePanel:function (panel,span)
        {
            try {
                
                var currentWidget = this;
                panel.slideUp();
                var $this = span;
                if (!$this.hasClass('panel-collapsed')) {
                    $this.addClass('panel-collapsed');
                    //$this.find('i').removeClass('glyphicon-chevron-up').addClass('glyphicon-chevron-down');
                    $this.find('img').attr("src", "img/arrow_up.png");
                    $(currentWidget.pnlSearchResults)[0].style.width="200px";
                }
                else {

                    $this.removeClass('panel-collapsed');
                    //$this.find('i').removeClass('glyphicon-chevron-down').addClass('glyphicon-chevron-up');
                    $this.find('img').attr("src", "img/arrow_down.png");
                    $(currentWidget.pnlSearchResults)[0].style.width = "510px";
                }
            }
            catch (e) {
                console.log(e);
            }
        },
        downloadResults: function () {
       
            try {
              
                var currentWidget = this;
                var strData = currentWidget.data;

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
                            //jAlert('Data Exported successfully', 'SpatialSearch');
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
         
            //var textToWrite = currentWidget.data;
            //var textFileAsBlob = new Blob([textToWrite], { type: 'text/plain' });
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
        catch(e)
        {
            console.log(e);
        }
        },
       
        
    });
    return Widget;
});