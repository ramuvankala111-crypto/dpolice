define([
    'dojo/_base/declare',
    'dijit/_WidgetBase',
    'dijit/_TemplatedMixin',
    'dijit/_WidgetsInTemplateMixin',
    'dojo/_base/lang',
    'dojo/_base/Color',
    'esri/toolbars/draw',
    'esri/layers/GraphicsLayer',
    'esri/graphic',
    'esri/renderers/SimpleRenderer',
    'dojo/text!../Draw/templates/Draw.html',
     'dojo/text!../Draw/templates/DrawText.html',
    'esri/renderers/UniqueValueRenderer',
    'esri/symbols/SimpleMarkerSymbol',
    'esri/symbols/SimpleLineSymbol',
    'esri/symbols/SimpleFillSymbol',
    'esri/layers/FeatureLayer',
    'dojo/topic',
    'dojo/aspect',
    "dojo/i18n!emap/Draw/nls/strings", // localization
    "dojox/widget/ColorPicker",
    "esri/symbols/Font", "esri/symbols/TextSymbol", "dojo/dom-construct", "dojo/dom-style",
    "dojo/on", "dojo/_base/window",
    "esri/toolbars/edit",
    "dijit/Menu", "dijit/MenuItem", "dijit/MenuSeparator",
     'dojo/_base/window',
    'dijit/form/Button',
   
    'xstyle/css!../Draw/css/Draw.css',
    'xstyle/css!dojox/widget/ColorPicker/ColorPicker.css'

    
], function (declare, _WidgetBase, _TemplatedMixin, _WidgetsInTemplateMixin, lang, Color, Draw, GraphicsLayer, Graphic, SimpleRenderer, drawTemplate,drawTextTemplate,
    UniqueValueRenderer, SimpleMarkerSymbol, SimpleLineSymbol, SimpleFillSymbol, FeatureLayer, topic, aspect, i18n, ColorPicker, Font, TextSymbol, domConstruct,domStyle,
    on,win,Edit, Menu, MenuItem, MenuSeparator,win) {
    //'use strict';
    // main draw dijit
    var Widget= declare([_WidgetBase, _TemplatedMixin, _WidgetsInTemplateMixin], {
        widgetsInTemplate: true,
        templateString: drawTemplate,
        drawToolbar: null,
        graphics: null,
        mapClickMode: null,
        isTextTool:false,
        colorCode: null,
        editToolbar:null, 
        ctxMenuForGraphics:null, 
        ctxMenuForMap:null,
        selected: null,
        pointSymbol: null,
        polylineSymbol: null,
        polygonSymbol: null,
        drawTextWidget: null,
        tooltip: null,
        toolFunc: null,
        redliningGraphicsLayer: null,
        redliningLayerId:"_RedliningLayer",
        /// <summary>
        /// Constructor function to initialize the class level variables.
        /// </summary>
        /// <param name="options">options containing the values to initialzie the class level variables.</param>  
        /// <param name="srcRefNode">Reference node to which the widget is attached to.</param>
        constructor: function (options, srcRefNode) {

            // mix in settings and defaults           
            options = options || {};
            lang.mixin(this, options); //update the properties

            // widget node
            this.domNode = srcRefNode;

            // store localized strings
            this._i18n = i18n;

        },
        /* startup function */
        startup: function () {
            try{
                
                var currentWidget = this;
                this.inherited(arguments);

                currentWidget.initializeGraphics();
                currentWidget.drawTextWidget = DrawTextDijit({ map: currentWidget.map,drawWidget:currentWidget,nls:currentWidget._i18n}).placeAt(win.body());
               
            }
            catch (e) {
                console.log(e);
            }
        },
        /// <summary>
        /// This function to initialize the graphic layer and add it to the map
        /// </summary>
     
        initializeGraphics:function()
        {
            var currentWidget = this;
            var graphicLayer = new GraphicsLayer();
            graphicLayer.id = currentWidget.redliningLayerId;
            currentWidget.redliningGraphicsLayer = currentWidget.map.addLayer(graphicLayer);
            currentWidget.AttachMouseEvents();
        },
        postCreate: function () {
            try{
                
                this.inherited(arguments);
                var currentWidget = this;
                this.drawToolbar = new Draw(currentWidget.map, { showTooltips: true });
              

                this.drawToolbar.on('draw-end', lang.hitch(this, 'onDrawToolbarDrawEnd'));

                topic.subscribe('mapClickMode/setCurrent', lang.hitch(this, function (mode) {
                    //if not draw deactivate the drawing tools
                    if (mode != "draw") {
                        currentWidget.drawToolbar.deactivate();
                    }
                }));

                topic.subscribe('map/turnOffcustomTooltip', lang.hitch(this, function () {
                    if (currentWidget.tooltip != null) {
                        currentWidget.tooltip.style.display = "none";
                        if (currentWidget.toolFunc) {
                            currentWidget.toolFunc.remove();
                            currentWidget.isTextTool = false;
                        }
                    }
                }));
                
                this.createToolbarAndContextMenu();            

                currentWidget.map.on("click",
                              function (evt) {                                 
                                    currentWidget.showCommentsPane(evt);
                              }
                     );

                currentWidget.map.on("mapcommand",
                             function (evt) {
                                 alert("map -custom" + evt);
                             }
                    );

                this.createGraphicSymbols();

              
            }
            catch (e) {
                console.log(e);
            }

          
            
        },
        /// <summary>
        ///  this event is used to create the tool bar for context menu when user clicks on the right button 
        /// </summary>
        createToolbarAndContextMenu:function () {
            try{               
               
                var currentWidget = this;
                    this.editToolbar = new Edit(currentWidget.map);
                    currentWidget.map.on("click", function (evt) {
                        currentWidget.editToolbar.deactivate();
                    });
                  
                    currentWidget.createGraphicsMenu();
                }
               catch (e) {
                    console.log("Error in creating context menu :" +e);
                }
        },
        /// <summary>
        ///  this function is used to implement the actions for context menu items 
        /// </summary>
        createGraphicsMenu:function () {
            // Creates right-click context menu for GRAPHICS
            try{
                var currentWidget = this;
               
                currentWidget.ctxMenuForGraphics = new Menu({});
               

                currentWidget.ctxMenuForGraphics.addChild(new MenuItem({
                    label: "Move",
                    onClick: function () {
                        currentWidget.editToolbar.activate(Edit.MOVE, currentWidget.selected);
                    }
                }));

                currentWidget.ctxMenuForGraphics.addChild(new MenuItem({
                    label: "Add Text",
                    onClick: function (evt) {
                        console.log(evt);
                        $(currentWidget.drawTextWidget.pnlComments).animate({ "opacity": "show", top: "90px" }, 500);
                       // alert(evt.mapPoint);
                    }
                }));
              
                currentWidget.ctxMenuForGraphics.addChild(new MenuItem({
                    label: "Delete",
                    onClick: function () {
                        //currentWidget.map.graphics.remove(currentWidget.selected);
                        currentWidget.redliningGraphicsLayer.remove(currentWidget.selected);
                    }
                }));

                currentWidget.ctxMenuForGraphics.startup();
             
            }
            catch(e)
            {
                console.log(e);
            }
        },
        /// <summary>
        ///  this function is used to add tooltip for the text icon
        /// </summary>
        AttachMouseEvents:function()
        {   
            var currentWidget=this;

            if (currentWidget.mouseOverEvent)
                currentWidget.mouseOverEvent.remove();
            if (currentWidget.mouseOutEvent)
                currentWidget.mouseOutEvent.remove();

            currentWidget.mouseOverEvent = currentWidget.redliningGraphicsLayer.on("mouse-over", function (evt) {
                // We'll use this "selected" graphic to enable editing tools
                // on this graphic when the user click on one of the tools
                // listed in the menu.
                currentWidget.selected = evt.graphic;

                // Let's bind to the graphic underneath the mouse cursor
                currentWidget.ctxMenuForGraphics.bindDomNode(evt.graphic.getDojoShape().getNode());
            });

            currentWidget.mouseOutEvent = currentWidget.redliningGraphicsLayer.on("mouse-out", function (evt) {
                currentWidget.ctxMenuForGraphics.unBindDomNode(evt.graphic.getDojoShape().getNode());
            });
        },

        /// <summary>
        ///  this method is used to show the comments dialog when user selects the text option from the draw tool bar and
        ///click on the map,
        ///</summary>
        showCommentsPane:function (evt)
        {
           
            var currentWidget = this;
            
            selectedCoordinates = evt.mapPoint;    
            if (currentWidget.isTextTool) {
                $(currentWidget.drawTextWidget.pnlComments).animate({ "opacity": "show", top: "90px" }, 500);
                currentWidget.isTextTool = false;
                currentWidget.tooltip.style.display = "none!important";
              
                if (currentWidget.toolFunc) {
                    currentWidget.toolFunc.remove();
                    currentWidget.isTextTool = false;
                }
            }
   
        },
        /// <summary>
        /// this method is used to create the graphic sysbols for the map 
        /// </summary>
        createGraphicSymbols: function () {
           
                var currentWidget = this;               
                currentWidget.pointSymbol = new SimpleMarkerSymbol(new SimpleMarkerSymbol().setStyle("esriSMSCircle").setColor(new Color([255, 0, 0, 150])).setSize("10"));
                currentWidget.polylineSymbol = new SimpleLineSymbol(SimpleLineSymbol.STYLE_DASH, new Color([255, 0, 0]), 3);
                currentWidget.polygonSymbol = new esri.symbol.SimpleFillSymbol(esri.symbol.SimpleFillSymbol.STYLE_SOLID,
                new esri.symbol.SimpleLineSymbol(esri.symbol.SimpleLineSymbol.STYLE_DASHDOT,
                new esri.Color([255, 0, 0]), 2), new esri.Color([255, 255, 0, 0.25]));
                    
        },
        /// <summary>
        /// this method is used to draw point on map 
        /// </summary>
        drawPoint: function () {
            var currentWidget = this;
            this.disconnectMapClick();
            this.drawToolbar.activate(Draw.POINT);
            if (currentWidget.toolFunc) {
                currentWidget.toolFunc.remove();
                currentWidget.isTextTool = false;
            }
            currentWidget.clearControlStyles();
            $(currentWidget.imgPoint).addClass("tool-select-btn");
        },
        /// <summary>
        /// this method is used to draw multi point on map 
        /// </summary>
        drawMultiPoint: function () {
            this.disconnectMapClick();
            this.drawToolbar.activate(Draw.MULTI_POINT);
        },
        /// <summary>
        /// this method is used to draw circle on map
        /// </summary>
        drawCircle: function () {
            var currentWidget = this;
            this.disconnectMapClick();
            this.drawToolbar.activate(Draw.CIRCLE);
          
        },
        /// <summary>
        ///  this method is used to draw line on map 
         /// </summary>
        drawLine: function () {
            var currentWidget = this;
            this.disconnectMapClick();
            this.drawToolbar.activate(Draw.LINE);
            if (currentWidget.toolFunc)
            {
                currentWidget.toolFunc.remove();
                currentWidget.isTextTool = false;
            }
        },
        /// <summary>
        /// this method is used to draw polyline on map 
        /// </summary>
        drawPolyLine: function () {
            var currentWidget = this;
            this.disconnectMapClick();
            this.drawToolbar.activate(Draw.POLYLINE);
            if (currentWidget.toolFunc) {
                currentWidget.toolFunc.remove();
                currentWidget.isTextTool = false;
            }
            currentWidget.clearControlStyles();
            $(currentWidget.imgPolyline).addClass("tool-select-btn");
        },
        /// <summary>
        ///this method is used to draw freehand line on map 
         /// </summary>
        drawFreehandLine: function () {
            var currentWidget = this;
            this.disconnectMapClick();
            this.drawToolbar.activate(Draw.FREEHAND_POLYLINE);
            if (currentWidget.toolFunc) {
                currentWidget.toolFunc.remove();
                currentWidget.isTextTool = false;
            }
            currentWidget.clearControlStyles();
            $(currentWidget.imgLine).addClass("tool-select-btn");
        },
        /// <summary>
        ///this method is used to draw polygon on map 
        /// </summary>
        drawPolygon: function () {
            var currentWidget = this;
            this.disconnectMapClick();
            this.drawToolbar.activate(Draw.POLYGON);
            if (currentWidget.toolFunc) {
                currentWidget.toolFunc.remove();
                currentWidget.isTextTool = false;
            }
            currentWidget.clearControlStyles();
            $(currentWidget.imgPolygon).addClass("tool-select-btn");
        },
        /// <summary>
        ///this method is used to draw freehand polygon on map 
          /// </summary>
        drawFreehandPolygon: function () {
            var currentWidget = this;
            this.disconnectMapClick();
            this.drawToolbar.activate(Draw.FREEHAND_POLYGON);
            if (currentWidget.toolFunc) {
                currentWidget.toolFunc.remove();
                currentWidget.isTextTool = false;
            }
        },
        /// <summary>
        /// this method is used to draw arrow on map 
        /// </summary>
        drawArrow: function () {
            this.disconnectMapClick();
            this.drawToolbar.activate(Draw.ARROW);
        },
        /// <summary>
        /// this method is used to draw triangle on map 
          /// </summary>
        drawTriangle: function () {
            this.disconnectMapClick();
            this.drawToolbar.activate(Draw.TRIANGLE);
        },
        /// <summary>
        /// this method is used to draw rectangle on map 
        /// </summary>
        drawRectangle: function () {
            this.disconnectMapClick();
            this.drawToolbar.activate(Draw.RECTANGLE);
        },
        /// <summary>
        /// this method is used to draw ellipse on map 
         /// </summary>
        drawEllipse: function () {
            this.disconnectMapClick();
            this.drawToolbar.activate(Draw.ELLIPSE);
        },
        disconnectMapClick: function () {
            topic.publish('mapClickMode/setCurrent', 'draw');
           
        },
        /// <summary>
        /// this method is used to draw text on map
        /// </summary>
        drawText:function()
        {
            var currentWidget = this;
          
            var tip = currentWidget._i18n.textEditorToolTipLabel;
            currentWidget.tooltip = domConstruct.create("div", { "class": "tooltip customToottip", "innerHTML": tip }, currentWidget.map.container);
            domStyle.set(currentWidget.tooltip, "position", "fixed");
            currentWidget.toolFunc = currentWidget.map.on("mouse-move", function (evt) {
                var px, py;
                if (evt.clientX || evt.pageY) {
                    px = evt.clientX;
                    py = evt.clientY;
                } else {
                    px = evt.clientX + win.body().scrollLeft - win.body().clientLeft;
                    py = evt.clientY + win.body().scrollTop - win.body().clientTop;
                }
              
                currentWidget.tooltip.style.display = "none";
                domStyle.set(currentWidget.tooltip, { left: (px + 15) + "px", top: (py) + "px" });
              
                currentWidget.tooltip.style.display = "";
               
            });
            currentWidget.map.on("mouse-out", function (evt) {
                currentWidget.tooltip.style.display = "none";
            });

            this.drawToolbar.deactivate();
            currentWidget.isTextTool = true;
            currentWidget.clearControlStyles();
            $(currentWidget.imgText).addClass("tool-select-btn");
        },
        connectMapClick: function () {
            topic.publish('mapClickMode/setDefault');
           
        },
        /* this method is used to add graphic symbol on the map based on the selected draw tool*/
        onDrawToolbarDrawEnd: function (evt) {
            try {
              
                var currentWidget = this;
                this.drawToolbar.deactivate();
                this.connectMapClick();
               
                var graphic = new Graphic(evt.geometry, currentWidget.getGeometrySymbol(evt.geometry.type));
              

                var newgraphic = currentWidget.redliningGraphicsLayer.add(graphic);

                currentWidget.AttachMouseEvents();
              

            }
            catch (e) {
                console.log(e);
            }
        },

        getGeometrySymbol:function(geometryType)
        {
           
            var currentWidget = this;
            var symbol;
            switch (geometryType) {
                case "point":
                case "multipoint":
                    symbol = currentWidget.pointSymbol;
                    break;
                case "polyline":
                    symbol = currentWidget.polylineSymbol;
                    break;
                default:
                    symbol = currentWidget.polygonSymbol;
                    break;
            }
            return symbol;
        },

        /* this method is used to clear all the graphics drawn using draw tools. */
        clearGraphics: function () {
            var currentWidget = this;
            // jConfirm(currentWidget._i18n.DeleteConfirmLabel, currentWidget._i18n.ModuleNameLabel, function (r) {
            $.confirm({
                title: 'Confirm!',
                content: currentWidget._i18n.DeleteConfirmLabel,
                buttons: {
                    Yes: function () {
                        currentWidget.endDrawing();
                        currentWidget.connectMapClick();
                        currentWidget.isTextTool = false;
                        if (currentWidget.toolFunc) {
                            currentWidget.toolFunc.remove();

                        }
                        currentWidget.clearControlStyles();
                        
                    },
                    No: function () {
                       
                    },
                   
                }
            });
              
            
          
        },
        clearControlStyles:function()
        {
            var currentWidget = this;
            $(currentWidget.imgPoint).removeClass("tool-select-btn");
            $(currentWidget.imgLine).removeClass("tool-select-btn");
            $(currentWidget.imgPolyline).removeClass("tool-select-btn");
            $(currentWidget.imgPolygon).removeClass("tool-select-btn");
            $(currentWidget.imgText).removeClass("tool-select-btn");
        },
        endDrawing: function () {
            var currentWidget = this;
           
            this.drawToolbar.deactivate();
            currentWidget.redliningGraphicsLayer.clear();
        },
        onLayoutChange: function (open) {
            // end drawing on close of title pane
            if (!open) {
                this.endDrawing();
                if (this.mapClickMode === 'draw') {
                    topic.publish('mapClickMode/setDefault');
                }
            }
        },
        setMapClickMode: function (mode) {
            this.mapClickMode = mode;
        }
    });

    // Search Bar result dijit
    var DrawTextDijit = declare("emap.drawText", [_WidgetBase, _TemplatedMixin, _WidgetsInTemplateMixin], {
        widgetsInTemplate: true,
        templateString: drawTextTemplate,
        url: null,
        drawWidget: null,
        map: null,
        nls:null,
        constructor: function (options)
        {
          
            // mix in settings and defaults           
            options = options || {};
            lang.mixin(this, options); //update the properties
        },

        postCreate: function () {
            var currentWidget = this;
            this.inherited(arguments);
            $(currentWidget.draw_colorpicker)[0].setColor("#ce641d");
            require(["dojo/dnd/Moveable"],
                function (Moveable) {
                    var dnd = new Moveable(currentWidget.domNode, { skip: true });
                });

           
        },
        /* This method is used to close the comments dialog */
        _btnCloseCommentsClick: function (e) {

            var currentWidget = this;
            $(currentWidget.pnlComments).animate({ "opacity": "hide", top: "5px" }, 500);

        },

        /* This method is used to add the comments entered in the dialog to the map */
        addNotestoGraphics: function () {
            try {
              
                var currentWidget = this;
                var displayText = $(currentWidget.txtNotes).val();
                var fontsize = $(currentWidget.draw_fontsize).val();
                var fontstyle = $(currentWidget.draw_fontstyle).val();
                var fontname = '"' + $(currentWidget.draw_fontname).val() + '"';

                if (displayText == "") {                  
                    // jAlert(, currentWidget._i18n.ModuleNameLabel);
                    $.alert({
                        title: 'Message!',
                        content: currentWidget._i18n.textValidationMessage,
                        theme: 'light',
                        animation: 'zoom',
                        closeAnimation: 'scale'
                    });
                    return;
                }
                var font = new Font(
                    fontsize,
                    Font.STYLE_NORMAL,
                    Font.VARIANT_NORMAL,
                    Font.WEIGHT_BOLD,
                    fontname
                  );


                this.colorCode = $(currentWidget.draw_colorpicker)[0].value;
                var textSymbol = new TextSymbol(
                    displayText,
                    font,
                    new Color(this.colorCode)
                  );
                textSymbol.setOffset(0, 8);

                var latLongPoint = new esri.geometry.Point(selectedCoordinates, currentWidget.map.outSpatialReference);                
                currentWidget.drawWidget.redliningGraphicsLayer.add(new Graphic(latLongPoint, textSymbol));
                currentWidget.drawWidget.AttachMouseEvents();

                $(currentWidget.pnlComments).animate({ "opacity": "hide", top: "5px" }, 500);
            }
            catch (e) {
                console.log(e);
            }
        },

        


    });
    return Widget;
});