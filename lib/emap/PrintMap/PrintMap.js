define([
    'dojo/_base/declare',
    'dijit/_WidgetBase',
    'dijit/_TemplatedMixin',
    'dijit/_WidgetsInTemplateMixin',
    'esri/tasks/PrintTask',
    "esri/tasks/LegendLayer",
    'dojo/store/Memory',
    'dojo/_base/lang',
    'dojo/_base/array',
    'dojo/topic',
    'dojo/dom-style',
    'dojo/dom-construct',
    'dojo/dom-class',   
    'dojo/text!emap/PrintMap/templates/PrintMap.html',
    'dojo/text!emap/Print/templates/PrintResult.html',
    "dojo/i18n!emap/PrintMap/nls/strings", // localization
    'esri/tasks/PrintTemplate',
    'esri/tasks/PrintParameters',
    'esri/request',

    'dijit/form/Form',
    'dijit/form/FilteringSelect',
    'dijit/form/ValidationTextBox',
    'dijit/form/NumberTextBox',
    'dijit/form/Button',
    'dijit/form/CheckBox',
    'dijit/ProgressBar',
    'dijit/form/DropDownButton',
    'dijit/TooltipDialog',
    'dijit/form/RadioButton',
    "dijit/Dialog",
    'xstyle/css!../PrintMap/css/PrintMap.css',
], function (declare, _WidgetBase, _TemplatedMixin, _WidgetsInTemplateMixin,
    PrintTask, LegendLayer,
    Memory, lang, array, topic, Style, domConstruct, domClass, printTemplate, printResultTemplate,
    i18n, PrintTemplate, PrintParameters, esriRequest) {
    //
    // Main print dijit
    var PrintDijit = declare([_WidgetBase, _TemplatedMixin, _WidgetsInTemplateMixin], {
      
        widgetsInTemplate: true,
        
        templateString: printTemplate,
        map: null,
        count: 1,
        results: [],
        authorText: null,
        copyrightText: null,
        defaultTitle: null,
        defaultFormat: null,
        defaultLayout: null,     
        pdfIcon: require.toUrl('emap/Print/images/pdf.png'),
        imageIcon: require.toUrl('emap/Print/images/image.png'),
        printTaskURL: null,
        printTask: null,

        constructor: function (options, srcRefNode) {
            // mix in settings and defaults     
           
            options = options || {};
            lang.mixin(this, options); //update the properties

            // widget node
            this.domNode = srcRefNode;

            // store localized strings
            this._i18n = i18n;

        },

        startup: function () {
         
            this.inherited(arguments);
          
        },
        postCreate: function () {
            try{
                var currentWidget = this;
                this.inherited(arguments);
                this.printTask = new PrintTask(currentWidget.config.printTaskURL);
                this.printparams = new PrintParameters();
                this.printparams.map = this.map;
                this.printparams.outSpatialReference = currentWidget.map.spatialReference; //new esri.SpatialReference({ wkid: 4326 });//this.map.spatialReference;


                esriRequest({
                    url: currentWidget.config.printTaskURL,
                    content: {
                        f: 'json'
                    },
                    handleAs: 'json',
                    callbackParamName: 'callback',
                    load: lang.hitch(this, '_handlePrintInfo'),
                    error: lang.hitch(this, '_handleError')
                });

            }
            catch (e) {
                console.log(e);
            }
          
        },

        _handleError: function (err) {
            topic.publish('viewer/handleError', {
                source: 'Print',
                error: err
            });
        },
        _handlePrintInfo: function (data) {
            try {
                var currentWidget = this;
                var Layout_Template = array.filter(data.parameters, function (param) {
                    return param.name === 'Layout_Template';
                });
                if (Layout_Template.length === 0) {
                    topic.publish('viewer/handleError', {
                        source: 'Print',
                        error: 'Print service parameters name for templates must be \'Layout_Template\''
                    });
                    return;
                }

                var layoutItems = array.map(Layout_Template[0].choiceList, function (item) {
                    return {
                        name: item,
                        id: item
                    };
                });
                layoutItems.sort(function (a, b) {
                    return (a.name > b.name) ? 1 : ((b.name > a.name) ? -1 : 0);
                });
              
                array.map(layoutItems,function(item)
                {
                    optn = document.createElement("OPTION");
                    optn.text = optn.value = item.name;
                    $(currentWidget.layout).append(optn);
                });

               
            }
            catch (e) {
                console.log(e);
            }

        },
      
        print: function () {
            try{
               // if (this.printSettingsFormDijit.isValid()) {
                var currentWidget = this;
                topic.publish('mapClickMode/setCurrent', 'print');
                   
                    var title = $(currentWidget.title).val();
                    var format=$(currentWidget.format).val();
                    var layout = $(currentWidget.layout).val();
                    if (title == "") {                       
                        jAlert(currentWidget._i18n.MapTitleLabel, currentWidget._i18n.ModuleNameLabel);
                        return;
                    }

                    var LegendLayers = [];
                    var legendLayer;

                    //get the legend layers to be displayed in the print template
                    dojo.map(currentWidget.map.layerIds, function (layerId) {
                        var layerDtls = currentWidget.map.getLayer(layerId);
                        if (("esri.layers.ArcGISDynamicMapServiceLayer" === layerDtls.declaredClass && layerDtls.version > 10.01)
                            || ("esri.layers.ArcGISTiledMapServiceLayer" === layerDtls.declaredClass && layerDtls.version > 10.01)
                            || ("esri.layers.ArcGISImageServiceLayer" === layerDtls.declaredClass && 10.2 <= a.version)
                            ) {
                            legendLayer = LegendLayer();
                            legendLayer.layerId = layerDtls.id;
                            LegendLayers.push(legendLayer);

                        }
                    });

                    





                    var template = new PrintTemplate();
                    template.format =format;
                    template.layout = layout;
                    /*jslint evil: true */
                    template.preserveScale = true;//eval(form.preserveScale); //turns a string 'true' into true
                    /*jslint evil: false */
                    template.label = title;
                    //template.exportOptions = mapOnlyForm;
                    template.layoutOptions = {
                        authorText: currentWidget.config.authorText,  //this.authorText,
                        copyrightText:currentWidget.config.copyrightText, //this.copyrightText,
                        //legendLayers:false, //(layoutForm.legend.length > 0 && layoutForm.legend[0]) ? null : [],
                        legendLayers: LegendLayers,
                        titleText: title,
                        scalebarUnit: "Kilimeters" //layoutForm.scalebarUnit
                    };
                    this.printparams.template = template;
                    var fileHandel = this.printTask.execute(this.printparams);
                    //
                    var result = new PrintResultDijit({
                   
                        count: this.count.toString(),
                  
                        icon: (format === 'PDF') ? this.pdfIcon : this.imageIcon,
                        docName: title,
                        title: format + ', ' + layout,
                        fileHandle: fileHandel
                    }).placeAt(this.printResultsNode, 'last');
                
                    result.startup();                 
                    this.count++;
               
            }
            catch (e) {
                console.log(e);
            }
        },
        clearResults: function () {
            var currentWidget = this;
            topic.publish('mapClickMode/setCurrent', 'print');
            domConstruct.empty(this.printResultsNode);
          
            this.count = 1;

            //clearing values
            $(currentWidget.title).val("");

        },
      
    });

    // Print result dijit
    var PrintResultDijit = declare([_WidgetBase, _TemplatedMixin, _WidgetsInTemplateMixin], {
      
        widgetsInTemplate: true,
        templateString: printResultTemplate,
        url: null,
        startup : function() {
            this.inherited(arguments);
        },
        postCreate: function () {
           
            this.inherited(arguments);
            this.fileHandle.then(lang.hitch(this, '_onPrintComplete'), lang.hitch(this, '_onPrintError'));
        },
        _onPrintComplete: function (data) {
            
            if (data.url) {
                this.url = data.url;
                this.nameNode.innerHTML = '<span class="bold">' + this.docName + '</span>';
                domClass.add(this.resultNode, 'printResultHover');
            } else {
                this._onPrintError('Error, try again');
            }
        },
        _onPrintError: function (err) {
            
            topic.publish('viewer/handleError', {
                source: 'Print',
                error: err
            });
            this.nameNode.innerHTML = '<span class="bold">Error, try again</span>';
            domClass.add(this.resultNode, 'printResultError');
        },
        _openPrint: function () {
           
            if (this.url !== null) {
                window.open(this.url);
            }
        }
    });
    return PrintDijit;
});