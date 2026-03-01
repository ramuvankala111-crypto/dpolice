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
    "dojo/text!emap/AdvancedSearch/templates/AdvancedSearch.html",
    "dojo/text!emap/AdvancedSearch/templates/AdvancedSearchResults.html", // template html
    // template html
    "dojo/i18n!emap/AdvancedSearch/nls/strings", // localization
    "dojo/dom-class",
    "dojo/dom-style",
   'dojo/_base/window',
   "esri/dijit/PopupTemplate",
   'esri/symbols/SimpleMarkerSymbol',
    'esri/symbols/SimpleLineSymbol',
    'esri/symbols/SimpleFillSymbol',
     "esri/tasks/query",
    "esri/tasks/QueryTask", "esri/tasks/IdentifyTask", "esri/tasks/IdentifyParameters",
    "esri/InfoTemplate", 'esri/graphic', "esri/tasks/geometry",

   'xstyle/css!../AdvancedSearch/css/AdvancedSearch.css'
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
    dijitTemplate, AdvancedSearchResultsTemplate, i18n,
    domClass, domStyle, win, PopupTemplate,
    SimpleMarkerSymbol, SimpleLineSymbol, SimpleFillSymbol,
    Query, QueryTask, IdentifyTask, IdentifyParameters, InfoTemplate,Graphic
  
) {
    var Widget = declare("emap.AdvancedSearch", [_WidgetBase, _TemplatedMixin, Evented], {

        // template HTML
        templateString: dijitTemplate,
        theme: "HomeButton",
        map: null,
        visible: true,
        navToolbar: null,
        identifyLayerUrl: null,
        layerIds: null,
        CurrentMapCommand: '',
        advsrch_OIDName: null,
        advsrch_gBoolFieldStringType: false,
        SearchResultsWidget: null,
        advsrch_gFilteredLyrName:null,
        pointSymbol: null,
        polylineSymbol: null,
        polygonSymbol: null,
        gsvc: null,
        /// <summary>
        /// Constructor function to initialize the class level variables.
        /// </summary>
        /// <param name="options">options containing the values to initialzie the class level variables.</param>  
        /// <param name="srcRefNode">Reference node to which the widget is attached to.</param>
        constructor: function (options, srcRefNode) {

            // mix in settings and defaults           
            options = options || {};
            lang.mixin(this, options); //update the properties
            this.map = options.map;
            // widget node
            this.domNode = srcRefNode;

            // store localized strings
            this._i18n = i18n;
            this.gsvc = new esri.tasks.GeometryService(configOptions.geometryService);
        },
        // bind listener for button to action
        postCreate: function () {
            try {
                var currentWidget = this;
                currentWidget.inherited(arguments);
                currentWidget.createGraphicSymbols();

                topic.subscribe('LayerControl/layer-add', lang.hitch(this, function (layer) {                  
                    $(currentWidget.selectMapServ).append(new Option(layer.title, layer.layer._url.path));
                }));

                topic.subscribe('LayerControl/RemoveLayer', lang.hitch(this, function (layer) {
                    $(currentWidget.selectMapServ).find("option[value='" + layer.url + "']").remove();
                }));

                topic.subscribe('LayerControl/ReLoad', lang.hitch(this, function (LayerControlData) {
                    
                    currentWidget.cleardropdown($(currentWidget.selectMapServ)[0]);                    
                    for(var i=0;i<LayerControlData.operationalLayers.length;i++)
                    {
                        $(currentWidget.selectMapServ).append(new Option(LayerControlData.operationalLayers[i].title, LayerControlData.operationalLayers[i].url));
                    }
                }));
              
            }
            catch (e) {
                console.log(e);
            }

        },
        /// <summary>
        /// This function is used to create the point, polyline, polygon symbols to highlight the features on map.
        /// </summary>  
        createGraphicSymbols: function () {           
            var currentWidget = this;
            var infoSymbol = new esri.symbol.PictureMarkerSymbol({
                "angle": 0,
                "xoffset": 0,
                "yoffset": 12,
                "type": "esriPMS",
                "url": "img/orange-dot-blink.gif",
                "contentType": "image/png",
                "width": 24,
                "height": 24
            });
            currentWidget.pointSymbol = infoSymbol; 
                currentWidget.polylineSymbol = new SimpleLineSymbol(SimpleLineSymbol.STYLE_SOLID, new Color([252, 13, 216]), 3);                
                currentWidget.polygonSymbol = new SimpleFillSymbol(SimpleFillSymbol.STYLE_SOLID, new SimpleLineSymbol(SimpleLineSymbol.STYLE_SOLID, new Color([0, 204, 0]), 2), new Color([204, 255, 229, 0.40]));
        },
        // start widget. called by user
        startup: function () {
            try {
                var currentWidget = this;
                currentWidget.SearchResultsWidget = AdvancedSearchResultsDijit({ map: currentWidget.map, nls: currentWidget._i18n }).placeAt(win.body());

                // map not defined
                if (!currentWidget.map) {
                    currentWidget.destroy();
                    console.log('AdvancedSearch::map required');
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
                require(["dojo/dnd/Moveable"],
                 function (Moveable) {
                     var dnd = new Moveable(currentWidget.SearchResultsWidget.domNode, { skip: true, handle: currentWidget.SearchResultsWidget.SearchResultsWindowHeader });
                 });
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
        /// <summary>
        /// This function is used to load the map services names which are added to map either by config file or dynamically.
        /// </summary>  
        loadMapServices: function () {
            var currentWidget = this;
          
            dojo.map(currentWidget.map.layerIds, function (layerId) {
                
                var layer = currentWidget.map.getLayer(layerId);
                if (layer.url != configOptions.basemapUrlVector && layer.url != configOptions.basemapUrlSatelite) {
                    $(currentWidget.selectMapServ).append(new Option(layer.className, layer.url));
                }
            });
        },
        /// <summary>
        /// This function is used to get the field names of the selected layer.
        /// </summary>  
        getFieldNames:function () {
            try{
                var currentWidget = this;
                var layerval = $(currentWidget.selectLayer).val();
                require(["esri/request"], function (esriRequest) {

                    var layerurl, requestHandle;
                    //clear previous selected values 
                    $(currentWidget.selectField).select2('data', null)
                    $(currentWidget.selectValue).select2('data', null)
                    // Doing empty all field values
                    currentWidget.cleardropdown($(currentWidget.selectField)[0]);
                    currentWidget.cleardropdown($(currentWidget.selectValue)[0]);
                   
                    $(currentWidget.txtAddValue).val("");
                    $(currentWidget.selectWhere).empty();
               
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
                        var intJ, optn;                       
                        currentWidget.cleardropdown($(currentWidget.selectField)[0]);
                        if (response.hasOwnProperty("fields")) {
                            for (intJ = 0; intJ < response.fields.length; intJ++) {
                                optn = document.createElement("OPTION");
                                optn.text = response.fields[intJ].alias;
                                optn.value = response.fields[intJ].name;
                              
                                if (response.fields[intJ].type == "esriFieldTypeOID")
                                   currentWidget.advsrch_OIDName = response.fields[intJ].name;

                                if (response.fields[intJ].type != "esriFieldTypeGeometry")
                                    $(currentWidget.selectField).append(new Option(optn.text, optn.value));
                            }

                        }

                    });

                    //currentWidget.requestHandle.then(currentWidget.requestSucceeded, currentWidget.requestFailed);
                });
            }
            catch(e)
            {
                console.log(e);
            }
        },
        /// <summary>
        /// This function is used to get the unique values of the selected field
        /// </summary>  
        getUniqueValues: function () {
          
                var currentWidget = this;
                var layerid = $(currentWidget.selectLayer).val();
                var fieldName = $(currentWidget.selectField).val();
               
                require(["esri/tasks/query", "esri/tasks/QueryTask"], function (Query, QueryTask) {
                    var query, queryTask;

                    // Doing empty all field values
                    currentWidget.cleardropdown($(currentWidget.selectValue)[0]);
                    $(currentWidget.txtAddValue).val("");

                    if (fieldName == "" || layerid == "")
                        return;
                 
                    queryTask = new QueryTask($(currentWidget.selectMapServ).val() +"/"+ layerid);

                    //Define query parameters
                    query = new Query();
                    query.outFields = [fieldName];
                    query.returnGeometry = false;
                    query.where = "1=1";
                   // queryTask.execute(query, currentWidget.populateUniqueValuesList);

                    queryTask.execute(query, function (results) {
                        currentWidget.populateUniqueValuesList(results)
                    },
                       function (error) {
                                console.log(error);
                    });
                });
          
        },
        //<summary>
        // Populate the dropdown list box with unique values
        //</summary>  
        populateUniqueValuesList: function (results) {
         
         
                var currentWidget = this;
               
                var features, intj, optn, colValue, values = [], testVals = {}, colName;

                colName = $(currentWidget.selectField).val();
              
                features = results.features;
                dojo.forEach(features, function (feature) {

                    colValue = feature.attributes[colName];
                    //Added by PVS
                    if (colValue != null)
                    {
                        if (!testVals[colValue]) {
                            testVals[colValue] = true;
                            values.push({ name: colValue });
                        }
                    }
                });

                var dataItems = {
                    identifier: 'name',
                    label: 'name',
                    items: values
                };
                currentWidget.cleardropdown($(currentWidget.selectValue)[0]);

                for (intj = 0; intj < dataItems.items.length; intj++) {
                    optn = document.createElement("OPTION");
                    optn.text = dataItems.items[intj].name;
                    optn.value = dataItems.items[intj].name;

                    //selectValue.options.add(optn);
                    $(currentWidget.selectValue).append(new Option(optn.text, optn.value));
                }

                if (results.fields[0].type == "esriFieldTypeString")
                    this.advsrch_gBoolFieldStringType = true;
                else
                    this.advsrch_gBoolFieldStringType = false;

               currentWidget.fillOperators();                      
        },
        //<summary>
        // This function is used to fill the operators dropdown list
        //</summary> 
        fillOperators:function () {
        
                var currentWidget=this;
                if ((this.advsrch_gBoolFieldStringType == true) 
                    &&($(currentWidget.selectOperator).find("option").eq(2).val() != "Like")) 
                    {
                    $(currentWidget.selectOperator).empty();

                    $(currentWidget.selectOperator).append(new Option("Equal", "="));
                    $(currentWidget.selectOperator).append(new Option("Not Equal", "<>"));
                    $(currentWidget.selectOperator).append(new Option("Contain", "Like"));
                    $(currentWidget.selectOperator).append(new Option("IS NULL", "is null"));
                    $(currentWidget.selectOperator).append(new Option("NOT NULL", "is not null"));
                    //Added by PVS
                    currentWidget.ValidateRadioControlVisibility();
                }
                else if ((this.advsrch_gBoolFieldStringType == false)
                     && ($(currentWidget.selectOperator).find("option").eq(2).val() != ">"))
                {
                    $(currentWidget.selectOperator).empty();

                    $(currentWidget.selectOperator).append(new Option("Equal", "="));
                    $(currentWidget.selectOperator).append(new Option("Not Equal", "<>"));
                    $(currentWidget.selectOperator).append(new Option("Greater Than", ">"));
                    $(currentWidget.selectOperator).append(new Option("Greater Than or Equal", ">="));
                    $(currentWidget.selectOperator).append(new Option("Less Than", "<"));
                    $(currentWidget.selectOperator).append(new Option("Less Than or Equal", "<="));
                    $(currentWidget.selectOperator).append(new Option("IS NULL", "is null"));
                    $(currentWidget.selectOperator).append(new Option("NOT NULL", "is not null"));
                    //Added by PVS
                    currentWidget.ValidateRadioControlVisibility();
                }
           
        },
        //<summary>
        // This function is used to clear the dropdown list based on the dropdown list id passed.
        //</summary> 
        cleardropdown:function (ddl) {                
                var optn, intI;
                if (ddl.options.length > 0)
                {
                    for (intI = ddl.options.length - 1; intI >= 0; intI--) {
                        ddl.remove(intI);
                    } //s           
                    optn = document.createElement("OPTION");
                    optn.text = optn.value = "";
                    ddl.options.add(optn);
                }
                
            
        },
        //<summary>
        // This function is used to check all the mandetory information is provided before performing the search operation
        //</summary> 
        ValidateControls:  function () {
            var currentWidget = this;
            if ($(currentWidget.selectMapServ).val() == "") {
                jAlert(currentWidget._i18n.SelectMapServiceLabel, currentWidget._i18n.ModuleNameLabel);
                return false;
              
            }
            else if ($(currentWidget.selectLayer).val() == "") {               
                jAlert(currentWidget._i18n.SelectLayerLabel, currentWidget._i18n.ModuleNameLabel);
                return false;
            }
            else if ($(currentWidget.selectField).val() == "") {               
                jAlert(currentWidget._i18n.SelectFieldLabel, currentWidget._i18n.ModuleNameLabel);
                return false;
            }
    
            if (($(currentWidget.selectOperator).val() != "is null") && ($(currentWidget.selectOperator).val() != "is not null") && ($(currentWidget.selectOperator).val() != "*")) {
                if ($(currentWidget.radAddValue).is(":checked") && $(currentWidget.txtAddValue).val() == "") {                 
                    jAlert(currentWidget._i18n.AddValueLabel, currentWidget._i18n.ModuleNameLabel);
                    return false;
                }
                if ($(currentWidget.radSelectValue).is(":checked") && $(currentWidget.selectValue).val() == "") {                  
                    jAlert(currentWidget._i18n.SelectValueLabel, currentWidget._i18n.ModuleNameLabel);
                    return false;
                }
            }

            return true;
        },

        //<summary>
        // This function is used to remove condition from listbox
        //</summary>
        removeCondition:function () {
            var currentWidget = this;
                try {
                    "use strict";
                var intCondSelRow, strValue, option, strSubStr;
                
                if ($(currentWidget.selectWhere).find("option:selected"))
                    $(currentWidget.selectWhere).find("option:selected").remove();
                else {                   
                    jAlert(currentWidget._i18n.RemoveConditionLabel, currentWidget._i18n.ModuleNameLabel);
                    return;
                }
                    
                if ($(currentWidget.selectWhere).find("option").length < 1)
                    return;

                strValue = $(currentWidget.selectWhere).find("option").first().val();

                strSubStr = strValue.substring(0, 3);
                if (strSubStr == "Or ")
                    strValue = strValue.substring(3);
                else if (strSubStr == "And")
                    strValue = strValue.substring(4);
                else {
                    $(currentWidget.selectWhere).prop("selectedIndex", 0);
                    return;
                }

                $(currentWidget.selectWhere).prop("selectedIndex", 0);
                $(currentWidget.selectWhere).find("option:selected").remove();

                option = document.createElement("option");
                option.text = strValue;
                option.value = strValue;
                $(currentWidget.selectWhere).prepend(option);

                $(currentWidget.selectWhere).prop("selectedIndex", 0);
        
            } catch (e) {
                   currentWidget.LogError("Error occurred while removing condition: ", e, true);
            }
},
        //<summary>
        // This function is used to enable or disable the controls based on the selections
        //</summary>
        enableordisableControls:function()
        {
            var currentWidget = this;
            try {
                if ($(currentWidget.radAddValue).is(":checked")) {
                    $(currentWidget.selectValue).attr("disabled", true);
                    $(currentWidget.txtAddValue).attr("disabled", false);
                }
                else if ($(currentWidget.radSelectValue).is(":checked")) {
                    $(currentWidget.selectValue).attr("disabled", false);
                    $(currentWidget.txtAddValue).attr("disabled", true);
                }
            }
            catch(e)
            {
                console.log(e);
            }
        },
        //<summary>
        // This function is used to enable or disable the controls based on the operator value
        //</summary>
        setControlVisibility:function()
        {
            var currentWidget = this;
            var strOperator = $(currentWidget.selectOperator).val();

            if (strOperator == "is null" || strOperator == "is not null") {
                $(currentWidget.selectValue).attr("disabled", true);
                $(currentWidget.txtAddValue).attr("disabled", true);
            }
            else {
                //Added by PVS
                    currentWidget.ValidateRadioControlVisibility();
                }
        },
        //Added by PVS//<summary>
        // This function is used to enable or disable the controls based on the radio buttons selected
        //</summary>
        ValidateRadioControlVisibility: function () {
            var currentWidget = this;
            if ($(currentWidget.radAddValue).is(":checked")) {
                $(currentWidget.txtAddValue).attr("disabled", false);
            }
            else {
                $(currentWidget.selectValue).attr("disabled", false);
            }
        },

        //<summary>
        // This function is used to add condition to the listbox control
        //</summary>
        addCondition:function () {
            var currentWidget = this;
                try {
                    "use strict";
                   
                    var intCondCnt, strFld, strOperator, strValue, strAndOr, strWehere, option, strSubStr, strWhere2Row;

                    if (currentWidget.ValidateControls()) {
                       
                        intCondCnt = $(currentWidget.selectWhere).find("option").length;

                        strFld = $(currentWidget.selectField).val();
                        strOperator = $(currentWidget.selectOperator).val();
                                           
                        //Added by pvs                        
                        if ($(currentWidget.radAddValue).is(":checked"))
                            strValue = $(currentWidget.txtAddValue).val().replace("'","''");
                        else
                            strValue = $(currentWidget.selectValue).val().replace("'", "''");

                        //Added by pvs
                        if ($(currentWidget.radAnd).is(":checked"))
                            strAndOr = $(currentWidget.radAnd).val();
                        else
                            strAndOr = $(currentWidget.radOr).val();
                       

                        if (this.advsrch_gBoolFieldStringType == true) {
                            if (strOperator == "Like")
                                strValue = " '" + strValue + "%' ";
                            else
                                strValue = " '" + strValue + "' ";
                        }

                   
                    if (intCondCnt == 0) {
                        if (strOperator == "is null" || strOperator == "is not null")
                            strWehere = strFld + " " + strOperator;
                        else
                            strWehere = strFld + " " + strOperator + " " + strValue;
                    }
                      
                    else if (intCondCnt != 0) {
                    
                            if (strOperator == "is null" || strOperator == "is not null")
                                strWehere = strAndOr + " " + strFld + " " + strOperator;
                            else
                                strWehere = strAndOr + " " + strFld + " " + strOperator + " " + strValue;                        
                    }

                    option = document.createElement("option");
                    option.text = strWehere;
                    option.value = strWehere;

                    strSubStr = strWehere.substring(0, 3);
                    if (strSubStr == "Or ")
                        strWhere2Row = strWehere.substring(3);
                    else if (strSubStr == "And")
                        strWhere2Row = strWehere.substring(4);

                    var boolExist = false;
                  
                    if($(currentWidget.selectWhere).find("option").length>0)
                    {
                        for(var i=0;i<$(currentWidget.selectWhere).find("option").length;i++)
                        {
                            var content = $(currentWidget.selectWhere).find("option")[i].value;
                            strSubStr = content.substring(0, 3);
                            if (strSubStr == "Or ")
                                content = content.substring(3);
                            else if (strSubStr == "And")
                                content = content.substring(4);
                            if (content == strWhere2Row) {
                                boolExist = true;
                                break;
                            }
                        }
                    }
                    
                    if (boolExist == true) {                       
                        jAlert(currentWidget._i18n.conditionValidation, currentWidget._i18n.ModuleNameLabel);
                       
                    } else {
                        $(currentWidget.selectWhere).append(option);                        
                    }
                    currentWidget.validateLengthofFields();
                    $(currentWidget.txtAddValue).value = "";
                }
            } catch (e) {
                currentWidget.LogError("Error occurred while adding condition: ", e, true);
            }
        },
        //<summary>
        // This function is used to validate the length of the fields
        //</summary>
        validateLengthofFields: function () {
            var currentWidget = this;
            var conditonLen = 0;
            for (var i = 0; i < $(currentWidget.selectWhere).find("option").length; i++) {
                conditonLen += $(currentWidget.selectWhere).find("option")[i].innerHTML.length;
            }
            if (conditonLen > 255) {                
                jAlert(currentWidget._i18n.MaxConditionsValidation, currentWidget._i18n.ModuleNameLabel);
                return;
            }
        },
        //<summary>
        // This event is used to search the results based on the selected criteria
        //</summary>
        _btnSearchClick: function (e) {

            var currentWidget = this;
            topic.publish('mapClickMode/setCurrent', 'AdvancedSearch');
            currentWidget.doFind();

        },
        //<summary>
        // This function is used to clear the controls to initial state
        //</summary>
        _btnClearClick: function () {

            // clearing all fields of current widget
            var currentWidget = this;
            topic.publish('mapClickMode/setCurrent', 'AdvancedSearch');
            $(currentWidget.selectMapServ)[0].selectedIndex = 0;
            currentWidget.cleardropdown($(currentWidget.selectLayer)[0]);
            currentWidget.cleardropdown($(currentWidget.selectField)[0]);
            currentWidget.cleardropdown($(currentWidget.selectValue)[0]);

            $(currentWidget.selectMapServ).select2('data', null);
            $(currentWidget.selectLayer).select2('data', null);
            $(currentWidget.selectField).select2('data', null);
            $(currentWidget.selectValue).select2('data', null);
          
            $(currentWidget.txtAddValue).val("");
            $(currentWidget.selectWhere).empty();

            $(currentWidget.SearchResultsWidget.pnlSearchResults).hide();
            $(currentWidget.SearchResultsWidget.SearchResultsWindowIcon).removeClass("panel-collapsed");
            $(currentWidget.SearchResultsWidget.SearchResultsWindowIcon).parents('.panel').find('.panel-body').slideDown();
            $(currentWidget.SearchResultsWidget.SearchResultsWindowIcon).find('img').attr("src", "img/arrow_down.png");           

            currentWidget.map.graphics.clear();
            currentWidget.map.infoWindow.hide();
        },
        //<summary>
        // This function is used to search the results
        //</summary>
        doFind: function () {
          
            var currentWidget = this;
            try {
                "use strict";
    
            //Set the search text to the value in the box
            var queryTask, query, strWehere, layerId;

            $(this).addClass("wait");

            if (!currentWidget.ValidateControls())
                return;

            // Validating for conditions before search
            if ($(currentWidget.selectWhere).find("option").length <= 0) {                
                jAlert(currentWidget._i18n.ProvideSearchCriteriaCondition, currentWidget._i18n.ModuleNameLabel);
                return;
            }

           
            $(currentWidget.SearchResultsWidget.AdvSearchGridDiv).empty();
         
            strWehere = "";
            //Added by pvs : Bug Fixing
            for (var i = 0; i < $(currentWidget.selectWhere).find("option").length; i++) {
                strWehere = strWehere + " " + $(currentWidget.selectWhere).find("option")[i].value;
            }

           
            strWehere = $.trim(strWehere);

            //initialize query task
           layerId = $(currentWidget.selectLayer).val();                 

            var url = $(currentWidget.selectMapServ).val() + "/" + layerId;
            console.log(url);
            queryTask = new esri.tasks.QueryTask(url);


            //Define query parameters
            query = new esri.tasks.Query();
            query.outFields = ["*"];
            query.returnGeometry = true;
            query.where = strWehere;
            queryTask.execute(query, function (results) {
                $(currentWidget.SearchResultsWidget.pnlSearchResults).hide();
                currentWidget.showResultsNew(results)
            },
                     function (error) {
                         console.log(error);
                     });

           

        } catch (e) {
               currentWidget.LogError("Error occurred while searching features by attributes:", e, true);
        }
        },
        /// <summary>
        /// This function is used to highlight all the search results on map with maximum extent
        /// </summary>
        zoomToSearchResults: function (resultgeometries) {
            var currentWidget = this;
            currentWidget.gsvc.union(resultgeometries, function (resultGeometry) {
                currentWidget.map.setExtent(resultGeometry.getExtent());
            }, function (error) {
                console.log(error);
            })
        },
        /// <summary>
        /// This function is used to bind the search results to datagrid 
        /// </summary>
        showResultsNew:  function (results)
        {
       
            var currentWidget = this;
            require([
                        "dojo/_base/array", "dojo/_base/declare", "dgrid/OnDemandGrid", "dgrid/Selection", "dojo/store/Memory" , "dgrid/extensions/Pagination"

                    ], function (
                        array, declare, Grid, Selection, Memory, Pagination

                    ) {
                    
                            var infoSymbol, items, graphic, data;

                            //This function works with an array of FindResult that the task returns
                            currentWidget.map.graphics.clear();
                        
                            if (!results.hasOwnProperty("features")) {
                                jAlert(currentWidget._i18n.NoResultsFoundLabel, currentWidget._i18n.ModuleNameLabel);
                                return; // no features, something went wrong
                            }
                            else if(results.features.length==0)
                            {
                                jAlert(currentWidget._i18n.NoResultsFoundLabel, currentWidget._i18n.ModuleNameLabel);
                                return;
                            }
                            var strData = "";
                           
                            for (var i = 0; i < results.fields.length; i++)
                            {
                                if(i < results.fields.length-1)
                                    strData = strData + results.fields[i].name + ",";
                                else
                                    strData = strData + results.fields[i].name + "\r\n";
                            }
                           
                            var advsrch_Grid = declare([Grid, Selection, Pagination]);

                            var columns = [{
                                label: currentWidget._i18n.ZoomLabel,  //wasn't able to inject an HTML <div> with image here
                                field: currentWidget.advsrch_OIDName,
                                formatter:currentWidget.makeZoomButton
                            }, {
                                label: currentWidget._i18n.IdentifyLabel,
                                field: currentWidget.advsrch_OIDName,
                                formatter:currentWidget.makeIdentifyButton
                            }, {
                                //label: results.displayFieldName,
                                //field: results.displayFieldName
                                label: $(currentWidget.selectField).val(),
                                field: $(currentWidget.selectField).val()
                            }];

                            //restrict sorting to the state name field
                            for (var i = 0; i < columns.length; i++) {
                                if (i == 2) {
                                    columns[i].sortable = true;
                                } else {
                                    columns[i].sortable = false;
                                }
                            }
            
                            grid = new  advsrch_Grid({
                                bufferRows: Infinity,
                                columns: columns,
                                pagingLinks: 1,
                                pagingTextBox: true,
                                firstLastArrows: true,
                                noDataMessage: currentWidget._i18n.noDataMessageLabel,
                                pageSizeOptions: [10, 15, 25]
                            }, currentWidget.SearchResultsWidget.AdvSearchGridDiv);

                            var intFeatCnt = results.features.length;
                            var resultGeometriesArray = [];
                            //create array of attributes
                            items = array.map(results.features, function (feature) {
                                if (feature.geometry != null)
                                 {
                                    if (feature.geometry.type == "point")
                                        symbol = currentWidget.pointSymbol;
                                    else if (feature.geometry.type == "line" || feature.geometry.type == "polyline")
                                        symbol = currentWidget.polylineSymbol;
                                    else if (feature.geometry.type == "polygon")
                                        symbol = currentWidget.polygonSymbol;
                                    resultGeometriesArray.push(feature.geometry);
                                    currentWidget.map.graphics.add(new Graphic(feature.geometry, symbol));
                                }
                                return feature.attributes;
                            });
                            if (resultGeometriesArray.length > 0) {
                                currentWidget.zoomToSearchResults(resultGeometriesArray);
                            }
                            array.map(items, function (item) {
                                if(item)
                                {
                                    for(var prop in item)
                                    {
                                        if (item.hasOwnProperty(prop)) {
                                            var colVal = item[prop];
                                            if (typeof colVal === 'string') {
                                                colVal = colVal.replace("\r\n", "");
                                                colVal = colVal.replace(",", "");
                                            }
                                            strData = strData + colVal + ",";
                                        }
                                    }
                                    strData = strData.substring(0, strData.length-1);
                                    strData = strData + "\r\n";
                                }
                            });

                            currentWidget.SearchResultsWidget.exportData = strData;
                        
                            $(currentWidget.SearchResultsWidget.totSelFeatCnt).text(currentWidget._i18n.TotalSearchRecordsLabel + intFeatCnt.toString());

                            //idProperty must be set manually if value is something other than 'id'
                            var memStore = new Memory({
                                data: items,
                                idProperty:currentWidget.advsrch_OIDName
                            });
                            window.grid.set("store", memStore);
                            window.grid.set("sort", results.displayFieldName);

                            currentWidget.advsrch_gFilteredLyrName = $(currentWidget.selectMapServ).val() +"/"+ $(currentWidget.selectLayer).val();

                            var fldOIDClick = ".field-" + currentWidget.advsrch_OIDName.toString() + ":click";

                        //grid.on(".field-" + currentWidget.advsrch_OIDName + ":click", function (e) {
                            grid.on(".dgrid-cell" + ":click", function (e) {
                                //retrieve the ObjectId when someone clicks on the magnifying glass                             
                                if (e.target.src.indexOf("zoom.png") > 0) {                                   
                                    currentWidget.zoomRow(e.target.alt);
                                }
                                else if (e.target.src.indexOf("identify.png") > 0)
                                    currentWidget.identifyRow(e.target.alt);
                            });

                            $(currentWidget.SearchResultsWidget.SearchResultsWindowIcon).removeClass("panel-collapsed");
                            $(currentWidget.SearchResultsWidget.SearchResultsWindowIcon).parents('.panel').find('.panel-body').slideDown();
                            $(currentWidget.SearchResultsWidget.SearchResultsWindowIcon).find('img').attr("src", "img/arrow_down.png");
                            $(currentWidget.SearchResultsWidget.pnlSearchResults).css("width", "300px");

                            $(currentWidget.SearchResultsWidget.pnlSearchResults).animate({ "opacity": "show", top: "145" }, 500);
                            $(currentWidget.selectOperator).val("=");
                            currentWidget.enableordisableControls();

                       
                    });
        },
        /// <summary>
        /// This function is to zoom/idenity a feature based on the value.
        /// </summary>         
        /// <param name="strAction">value specifies the command zoom or identify</param>
        /// <param name="id">Unique value of the grid record</param>
        goToLocation: function (strAction, id) {
            var currentWidget = this;
            var features, feature, featureExtent, highlightSymbol, ptCentroid;
            try {
                currentWidget.map.graphics.clear();
                var query = new Query();
                var queryTask = new QueryTask(currentWidget.advsrch_gFilteredLyrName);

                query.where = currentWidget.advsrch_OIDName + " = " + id.toString();                
                query.returnGeometry = true;
                query.outFields = ["*"];
                queryTask.execute(query, function (results) {

                    features = results.features;
                    feature = features[0];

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
                    if (strAction == "zoom") {
                        currentWidget.map.centerAndZoom(ptCentroid, 4); //Raj: latest api method to zoom center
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
                        currentWidget.map.centerAndZoom(ptCentroid, 4); // Raj: Zoom to center of the object
                    }                    
                    currentWidget.SearchResultsWidget.showhidePanel($(currentWidget.SearchResultsWidget.pnlSearchResultsBody), $(currentWidget.SearchResultsWidget.SearchResultsWindowIcon));
                });

            }
            catch (e) {
                console.log(e);
            }
        },
        /// <summary>
        /// This function is used to identify the feature 
        /// </summary>        
        /// <param name="id">Unique value of the feature</param>
        identifyRow: function (id) {
            this.goToLocation("identify", id);
        },
        /// <summary>
        /// This function is used to zoom the feature 
        /// </summary>        
        /// <param name="id">Unique value of the feature</param>
        zoomRow: function (id) {
            this.goToLocation("zoom", id);
        },       
        /// <summary>
        /// This function is used to format the info window content
        /// </summary>
        formatInfowindowContent: function (result) {
            var popup = null;

            try {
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
                        fieldInfos: fieldInfos,
                        //showAttachments: (layer.hasAttachments)
                    });
                }
            }
            catch (e) {
                console.log(e);
            }
            return popup;

        },
        /// <summary>
        /// This function is used to create the zoom button for each row of the grid
        /// </summary>
        makeZoomButton: function (id) {
            //set the feature 'id' as the alt value for the image so that it can be used to query below
            var zBtn = "<div data-dojo-type='dijit/form/Button'><img src='../images/zoom.png' alt='" + id + "'";
            zBtn = zBtn + "title='Zoom' width='18' height='18'></div>";

            return zBtn;
        },
        /// <summary>
        /// This function is used to create the identify button for each row of the grid
        /// </summary>
        makeIdentifyButton:function  (id) {
            //set the feature 'id' as the alt value for the image so that it can be used to query below
            var zBtn = "<div data-dojo-type='dijit/form/Button'><img src='../images/identify.png' alt='" + id + "'";
            zBtn = zBtn + "title='Identify' width='18' height='18'></div>";

            return zBtn;
        },
        /// <summary>
        /// This function is used to write the error to console object
        /// </summary>
        LogError:  function (Usererror, exObj, showAlert) {
            var errMsg = Usererror + "\n" + exObj.message + "\n" + exObj.description;

            if (window.console && window.console.error)
                window.console.error(errMsg + "\n" + exObj.stack);
            if (showAlert)
                alert(errMsg);
        },
        /// <summary>
        /// This function is used to get the layer names based on the selected map service
        /// </summary>
        getLayerNames: function()
        {
         
            var currentWidget = this;
            var strMapServiceUrl = $(currentWidget.selectMapServ)[0].value;
           
            require(["esri/request"], function (esriRequest)
            {               
                var mainLayersRequest, intI, optn, layerInfo;
                // 
                //clear selection
                $(currentWidget.selectLayer).select2('data', null)
                $(currentWidget.selectField).select2('data', null)
                $(currentWidget.selectValue).select2('data', null)

                // Doing all fields empty
                currentWidget.cleardropdown($(currentWidget.selectLayer)[0]);
                currentWidget.cleardropdown($(currentWidget.selectField)[0]);
                currentWidget.cleardropdown($(currentWidget.selectValue)[0]);
                
                $(currentWidget.txtAddValue).val("");
                $(currentWidget.selectWhere).empty();
              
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
                            
                            if(response.geometryType!="")
                            {
                                optn = document.createElement("OPTION");
                                optn.text = response.name;
                                optn.value = response.id;

                                //selectLayer.options.append(optn);
                                if (response.fields!=null)
                                $(currentWidget.selectLayer).append(optn);
                                            
                            }

                        });

                       
                    }

                    // Calling getFieldNames function user on changing layer
                   // selectLayer.onchange = function () { getFieldNames(selectLayer.value) };

                }, function (error) {
                   currentWidget.LogError("Error occurred while loading map layers into listbox:", "The application was unable to load the map layers. " + error.message, true);
                });
            });
          }
    });

    // Search Bar result dijit
    var AdvancedSearchResultsDijit = declare("emap.AdvancedSearchResults", [_WidgetBase, _TemplatedMixin, _WidgetsInTemplateMixin], {
        widgetsInTemplate: true,
        templateString: AdvancedSearchResultsTemplate,
        url: null,
        exportData: null,
        map: null,
        nls:null,
        constructor: function (options) {
            lang.mixin(this, options);
        },
        postCreate: function () {
            this.inherited(arguments);
        },
        /// <summary>
        /// This event is used to close the search results window
        /// </summary>
        _btnCloseAdvancedSearchResultsClick: function (e) {

            var currentWidget = this;
            $(currentWidget.pnlSearchResults).animate({ "opacity": "hide", top: "45" }, 500);
            currentWidget.map.graphics.clear();
            currentWidget.map.infoWindow.hide();

        },
        /// <summary>
        /// This event is used to expand/collapse search results window
        /// </summary>
        _SearchResultsWindowIconClick: function (e) {
            try {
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
                    $(currentWidget.pnlSearchResults).css("width", "300px");
                }
            }
            catch (e) {
                console.log(e);
            }
        },
        /// <summary>
        /// This function is used to expand/collapse the search results panel
        /// </summary>
        showhidePanel: function (panel, span) {
            try {
                panel.slideUp();
                var currentWidget = this;
                var $this = span;
                if (!$this.hasClass('panel-collapsed')) {
                    $this.addClass('panel-collapsed');
                    //$this.find('i').removeClass('glyphicon-chevron-up').addClass('glyphicon-chevron-down');
                    $this.find('img').attr("src", "img/arrow_up.png");
                    $(currentWidget.pnlSearchResults)[0].style.width = "200px";
                }
                else {

                    $this.removeClass('panel-collapsed');
                    //$this.find('i').removeClass('glyphicon-chevron-down').addClass('glyphicon-chevron-up');
                    $this.find('img').attr("src", "img/arrow_down.png");
                    $(currentWidget.pnlSearchResults)[0].style.width = "300px";
                }
            }
            catch (e) {
                console.log(e);
            }
        },
        /// <summary>
        /// This function is used to export the results to excel
        /// </summary>
        downloadResults: function () {

            try {
               
                var currentWidget = this;
                var strData = currentWidget.exportData;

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
                            //jAlert('Data Exported  successfully', 'SpatialSearch');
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

                //var textToWrite = currentWidget.exportData;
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
            catch (e) {
                console.log(e);
            }
        },
       

    });

    return Widget;
});