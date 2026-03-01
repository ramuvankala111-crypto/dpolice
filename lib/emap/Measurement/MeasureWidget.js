//emap Measure widget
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
    "dijit/registry",
    "dijit/a11yclick", // Custom press, release, and click synthetic events which trigger on a left mouse click, touch, or space/enter keyup.
     "esri/dijit/Measurement",
     "dojo/dom-construct",
     "dojo/dom-style",
     "dojo/i18n!emap/Measurement/nls/strings", // localization
      'xstyle/css!../Measurement/css/Measurement.css'
],
function (
    dom,
    Color,
    Evented,
    declare,
    lang, array,
    topic,
    has, esriNS, Legend,
    _WidgetBase, registry, a11yclick, Measurement, domConstruct, domStyle, i18n
) {
    var Widget = declare("emap.MeasureWidget", [Measurement], {

        CurrentMapCommand: "",
        MouseMoveEvent: null,
        MouseOutEvent: null,
        tooltip: null,
        // blankPointSymbol: null,
        originalPointSymbol: null,
        emapClearCurrentMeasureCommand: false,
        constructor:function()
        {
            // store localized strings
            this._i18n = i18n;
        },
        postCreate: function () {

            this.inherited(arguments);

            var currentWidget = this;
            //keep the reference of the point symbol from the parent class
            // in case of distance make the markernull,and in case of point set it to original
            //currentWidget.originalPointSymbol = this._pointSymbol;

            var tip = currentWidget._i18n.tooltipLabel;
            currentWidget.tooltip = domConstruct.create("div", { "class": "tooltip", "innerHTML": tip }, currentWidget.map.container);
            domStyle.set(currentWidget.tooltip, "position", "fixed");
            var dynButton = $("<div style='text-align:left;padding:10px;color:navy'><b>" + currentWidget._i18n.NoteLabel + ":&nbsp;</b><br/>" + currentWidget._i18n.meterConLabel + "<br/>" + currentWidget._i18n.hecConLabel + "<br/>" + currentWidget._i18n.AcreConLabel + "</div><div style='text-align:right'><button class='btn btn-warning btngraphicsclear' data-dojo-attach-point='btnclear' style='font-size:11px;width:50px'>" + currentWidget._i18n.clearButtonLabel + "</button></div>");

            $(currentWidget.domNode).append(dynButton);

            $(currentWidget.domNode).on("click", ".btngraphicsclear", function () {
                currentWidget.disableActiveMeasureCommand();
                currentWidget.DetachHoverEvent();
                currentWidget.clearResult();

            });

            currentWidget.on("measure", function (evt) {
                //alert("measure");
                if (currentWidget.tooltip) {
                    if (evt.toolName == "area" || evt.toolName == "distance")
                        currentWidget.tooltip.innerHTML = currentWidget._i18n.tooltipEndLabel;
                }


            });

            currentWidget.on("measure-end", function (evt) {
                var toolName = evt.toolName;

                if (currentWidget.tooltip) {
                    if (toolName == "area" || toolName == "distance") {
                        currentWidget.tooltip.innerHTML = currentWidget._i18n.toooltipStartLabel;
                    }
                }
            });

            currentWidget.on("tool-change", function (evt) {


                // Raj: 27-feb-2015 ---if we call this method errors are comming need to investigate further
                if (currentWidget.CurrentMapCommand != 'measurecmd') {
                    topic.publish('mapClickMode/setCurrent', 'measurecmd');
                }
                currentWidget.AttachHoverEvent(evt.toolName);

            });

            topic.subscribe('mapClickMode/setCurrent', lang.hitch(this, function (mode) {

                //if not draw deactivate the drawing tools
                currentWidget.CurrentMapCommand = mode;
                if (currentWidget.CurrentMapCommand != 'measurecmd') {
                    currentWidget.disableActiveMeasureCommand();
                    currentWidget.DetachHoverEvent();

                }
            }));


        },


        locationToggleButton: function () {
            this.inherited(arguments);
            var currentWidget = this;

            try {
                var Toolstatus = dijit.byNode(this.location.domNode).get("checked");
                if (Toolstatus) {

                    //topic.publish('mapClickMode/setCurrent', 'measure');
                    //currentWidget.AttachHoverEvent('location');

                }
                else {
                    //topic.publish('mapClickMode/setCurrent', 'default');
                    currentWidget.DetachHoverEvent();

                }
            } catch (e) {
                console.log(e.message);
            }


        },
        distanceToggleButton: function () {
            this.inherited(arguments);
            var currentWidget = this;

            try {
                var Toolstatus = dijit.byNode(this.distance.domNode).get("checked");
                if (Toolstatus) {

                    $(".esriMeasurementResultValue").removeClass("AreaResultPrefix");
                    $(".esriMeasurementResultValue").addClass("LengthResultPrefix");

                    //topic.publish('mapClickMode/setCurrent', 'measure');
                    //currentWidget.AttachHoverEvent('distance');

                }
                else {
                    //topic.publish('mapClickMode/setCurrent', 'default');
                    currentWidget.DetachHoverEvent();

                }
            } catch (e) {
                console.log(e.message);
            }

        },
        areaToggleButton: function () {
            this.inherited(arguments);

            var currentWidget = this;

            try {
                var Toolstatus = dijit.byNode(this.area.domNode).get("checked");
                if (Toolstatus) {
                    $(".esriMeasurementResultValue").removeClass("LengthResultPrefix");
                    $(".esriMeasurementResultValue").addClass("AreaResultPrefix");
                    //topic.publish('mapClickMode/setCurrent', 'measure');
                    //currentWidget.AttachHoverEvent('area');

                }
                else {
                    //topic.publish('mapClickMode/setCurrent', 'default');
                    currentWidget.DetachHoverEvent();

                }
            } catch (e) {
                console.log(e.message);
            }


        },
        disableActiveMeasureCommand: function () {
            var currentWidget = this;
            currentWidget.setTool("area", false);
            currentWidget.setTool("distance", false);
            currentWidget.setTool("location", false);
        },
        DetachHoverEvent: function () {
            var currentWidget = this;


            if (currentWidget.MouseMoveEvent) {
                currentWidget.MouseMoveEvent.remove();
                currentWidget.MouseMoveEvent = null;
                if (currentWidget.tooltip)
                    currentWidget.tooltip.style.display = "none";

            }

            if (currentWidget.MouseOutEvent) {
                currentWidget.MouseOutEvent.remove();
                currentWidget.MouseOutEvent = null;
            }
        },
        setHoverCaption: function (toolName) {


            var currentWidget = this;
            try {
                if (!currentWidget.tooltip) {
                    return;
                }


                if (toolName == "location") {
                    currentWidget.tooltip.innerHTML = currentWidget._i18n.locationTooltipLabel;
                    //currentWidget._pointSymbol = currentWidget.originalPointSymbol;
                }
                else if (toolName == "area")
                    currentWidget.tooltip.innerHTML = currentWidget._i18n.areaTooltipLabel;
                else if (toolName == "distance") {
                    currentWidget.tooltip.innerHTML = currentWidget._i18n.distanceTooltipLabel;                   
                }
                currentWidget.tooltip.style.display = "";

            } catch (e) {
                console.log(e);
            }




        },
        AttachHoverEvent: function (toolName) {
            var currentWidget = this;

            currentWidget.setHoverCaption(toolName);
            if (currentWidget.MouseMoveEvent == null) {
                currentWidget.MouseMoveEvent = currentWidget.map.on("mouse-move", function (evt) {
                    try {


                        var px, py;
                        if (evt.clientX || evt.pageY) {
                            //console.log("x" + evt.clientX);
                            //console.log("y" + evt.clientY);
                            px = evt.clientX;
                            py = evt.clientY;
                            if (currentWidget.tooltip) {
                                // dojo.style(tooltip, "display", "none");
                                currentWidget.tooltip.style.display = "none";
                                domStyle.set(currentWidget.tooltip, { left: (px + 15) + "px", top: (py) + "px" });
                                // dojo.style(tooltip, "display", "");
                                currentWidget.tooltip.style.display = "";
                                // console.log("updated tooltip pos.");

                            }


                        }
                        //else {
                        //    px = evt.clientX + win.body().scrollLeft - win.body().clientLeft;
                        //    py = evt.clientY + win.body().scrollTop - win.body().clientTop;
                        //}



                    } catch (e) {
                        console.log(e);

                    }

                });


            }



            if (currentWidget.MouseOutEvent == null) {
                currentWidget.MouseOutEvent = currentWidget.map.on("mouse-out", function (evt) {
                    try {
                        currentWidget.tooltip.style.display = "none";
                    } catch (e) {
                        console.log(e);
                    }

                });

            }

        },




    });
    return Widget;
});