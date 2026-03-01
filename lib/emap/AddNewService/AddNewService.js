define([
    "dojo/dom","dijit/registry", "dojo/query",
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
    'dijit/Dialog',
    "dojo/on",
    "dojo/Deferred",
    "dojo/text!emap/AddNewService/templates/AddNewService.html", // template html
    "dojo/i18n!emap/AddNewService/nls/strings", // localization
    "dojo/dom-class",
    "dojo/dom-style",
     "esri/request",
     "esri/urlUtils",
     "esri/Credential",
     "esri/IdentityManager",
     "esri/IdentityManagerBase", "esri/kernel",
     "esri/layers/ArcGISDynamicMapServiceLayer",
    "esri/layers/ArcGISTiledMapServiceLayer",
     "esri/layers/FeatureLayer",
    "esri/layers/ArcGISImageServiceLayer",
    "esri/layers/ImageServiceParameters",
    "dojo/_base/json",
    "dojo/cookie",
   'xstyle/css!../AddNewService/css/AddNewService.css'
],
function (
    dom,registry,query,
    Color,
    Evented,
    declare,
    lang,
    topic,
    has, esriNS,
    _WidgetBase, a11yclick, _TemplatedMixin, _WidgetsInTemplateMixin,Dialog,
    on,
    Deferred,
    dijitTemplate, i18n,
    domClass, domStyle,
    esriRequest, urlUtils, 
    Credential,esriId, IdentityManagerBase, kernel,
    ArcGISDynamicMapServiceLayer, ArcGISTiledMapServiceLayer, FeatureLayer,
    ArcGISImageServiceLayer, ImageServiceParameters, dojoJson, dojocookie
) {
    var Widget = declare("emap.AddNewService", [_WidgetBase, _TemplatedMixin, Evented], {

        // template HTML
        widgetsInTemplate: true,
        templateString: dijitTemplate,
        theme: "HomeButton",
        map: null,
        visible: true,
        tree: null,
        AddMapServiceMode: "SERVER", // "SERVER" or "URL"
        currentCredentialObject:null,
        /// <summary>
        /// Constructor function to initialize the class level variables.
        /// </summary>
        /// <param name="options">options containing the values to initialzie the class level variables.</param>  
        /// <param name="srcRefNode">Reference node to which the widget is attached to.</param>
        
        constructor: function (options, srcRefNode) {
          
            // mix in settings and defaults           
            options = options || {};
            lang.mixin(this, options); //update the properties
            //this.legendDijit = options.legend;
            // widget node
            this.domNode = srcRefNode;

            // store localized strings
            this._i18n = i18n;

        },
        // bind listener for button to action
        postCreate: function () {
            this.inherited(arguments);
            var currentWidget = this;           
            currentWidget.loadESRIMapServers();
            currentWidget.ServerUIOptions_OnChange();
           
        },
        // start widget. called by user
        startup: function () {
            try {
                var currentWidget = this;

                // map not defined
                if (!currentWidget.map) {
                    currentWidget.destroy();
                    console.log('AddNewService::map required');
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
        /// <summary>
        /// This function is used to bind the servers to dropdownlist based on the entries in configuration file.
        /// </summary>      
        loadESRIMapServers: function ()
        {
        
            var currentWidget = this;
            var serversList=$(currentWidget.ANS_selectServer);
            $.each(currentWidget.config.serverDetails, function(val, serverObject) {
                serversList.append(
                    $('<option></option>').val(serverObject.serverUrl)
                                           .html(serverObject.name)
                                           .attr("tokenService", serverObject.tokenService)
                );
            });
            
        },

        processESRIRequest: function (url, data, disableIdentityFlag, deferred) {
            var currentWidget = this;
            var options = { disableIdentityLookup: disableIdentityFlag ,usePost:true};

            var requestHandle = esriRequest({
                url: url,
                content: data,
                handleAs: "json",
                callbackParamName: "callback"
            }, options);

            requestHandle.then(function (response) {
                //alert("response");
                deferred.resolve(response);
            }, function (error) {
                //console.error("Error occurred gettting repsonse:" + error);
                //LogError("Error occurred gettting repsonse:", error.message, true);
                //resolve fail
                deferred.reject(error);
            });


        },
        /// <summary>
        /// This event is used to add the service to the map either by using select the service from the configured server or from the user entered map service url.
        /// </summary>
        /// <param name="evt"></param>         
        btnClickAddNewServiceToMap: function (evt)
        {
           
            var currentWidget = this;
           
            var token = "";
            //If the user selects the from server option.
            if (currentWidget.AddMapServiceMode == "SERVER") {

                var selectedItem=currentWidget.tree.attr("selectedItem");

                if ($(currentWidget.ANS_selectServer).val() == "" || selectedItem == null)
                {
                    jAlert(currentWidget._i18n.MSLabel, currentWidget._i18n.ModuleNameLabel);
                    return;
                }
                else if (selectedItem.type == "folder")
                {
                    jAlert(currentWidget._i18n.MSLabel, currentWidget._i18n.ModuleNameLabel);
                    return;
                }
                url = currentWidget.tree.attr("selectedItem").serviceUrl + "/" + currentWidget.tree.attr("selectedItem").type;
            }
            else {
                url = $(currentWidget.ANS_txtURL).val();
                if (url == "") {
                  
                    jAlert(currentWidget._i18n.EMSLabel, currentWidget._i18n.ModuleNameLabel);
                    return;
                }

            }
            //If user selects from url option.
            if( (url.indexOf("MapServer") > 0 
                       || url.indexOf("FeatureServer") > 0 
                       || url.indexOf("ImageServer") > 0
                   )==false) {
                jAlert(currentWidget._i18n.InvalidMSLabel, currentWidget._i18n.ModuleNameLabel);
                return;
            }

            var isExist = false;
            console.log("source-" + url);

            //check for the map service if already exists or not
            dojo.map(currentWidget.map.layerIds, function (layerId) {
                var layerDtls = currentWidget.map.getLayer(layerId);
                if (layerDtls.url.toLowerCase() == url.toLowerCase()) {
                    jAlert(currentWidget._i18n.MSAlreadyExitsLabel, currentWidget._i18n.ModuleNameLabel);
                    isExist = true;
                }
            });
            if (isExist) {return;} //return if exists

            try {

                if (currentWidget.AddMapServiceMode == "SERVER") {

                    var deferredServiceInfo = new Deferred();
                    var content = { f: "json" };

                    ////get the layerInformation 
                    currentWidget.processESRIRequest(url, content, false, deferredServiceInfo);

                    deferredServiceInfo.then(
                        function (layerInfo)
                        {
                            var layerData = currentWidget.getMapServiceTypeandTitle(layerInfo, url);
                            currentWidget.AddSelectedMapServicetoCurrentMap(url, layerData.layertype, layerData.title);
                            $(currentWidget.AddMapServiceDialog).fadeOut(1000);
                        }
                        , function (error)
                        {
                            console.log(error);
                            jAlert(error.message);
                            $(currentWidget.AddMapServiceDialog).fadeOut(1000);
                        });

                }
                else if (currentWidget.AddMapServiceMode == "URL") {

                    var deferredChkVersionSecurity = new Deferred();
                    currentWidget.checkMapServiceSecurityandVersion(url, deferredChkVersionSecurity);
                    deferredChkVersionSecurity.then(function (result) {

                        if (result.isValid == true & result.isPublic == true) {

                            var layerData = currentWidget.getMapServiceTypeandTitle(result.LayerInfo, url);
                            currentWidget.AddSelectedMapServicetoCurrentMap(url, layerData.layertype, layerData.title);
                            $(currentWidget.AddMapServiceDialog).fadeOut(1000);


                        }
                        else if (result.isValid == true & result.isPublic == false) {
                            //fix the code
                            if (result.baseVersion == "10")
                            {
                                var layerData = currentWidget.getMapServiceTypeandTitle(result.LayerInfo, url);
                                currentWidget.AddSelectedMapServicetoCurrentMap(url, layerData.layertype, layerData.title);
                                $(currentWidget.AddMapServiceDialog).fadeOut(1000);

                            }
                            else {
                                jAlert(currentWidget._i18n.UnSupportSS, currentWidget._i18n.ModuleNameLabel);
                            }
                        }
                        else {
                            jAlert(currentWidget._i18n.ErrorLabel, currentWidget._i18n.ModuleNameLabel);

                        }
                            
                        console.log(result);
                    },
                                function (error) {
                                    //console.log(error);
                                    alert(error.message);
                                    console.log(error);
                                });
                }
                
                return;


                //var TokenServiceUrl = "";
                //var token = "";
                //var is93Service = false;

                //var deferred = new Deferred();
                //deferred.then(function (res) {

                //    currentWidget.AddMapServicetoCurrentMap(url, res, token);
                //    $(currentWidget.AddMapServiceDialog).fadeOut(1000);

                //}, function (err) {

                //    // This will be called when the deferred is rejected
                //    if (err.code == 499)//10.x Map Service ,,token required
                //    {
                //        is93Service = false;
                //        currentWidget.getMapServiceTokenandAddService(url, is93Service);
                //        $(currentWidget.AddMapServiceDialog).fadeOut(1000);

                //    }
                //    else if (err.code == 401)//9.3 Map Service
                //    {
                //        is93Service = true;
                //        jAlert("Incompatible map service version. ArcGIS Sever 9.3 secure map services are not supported", "Add Map Service");
                //        return;
                //    }
                //    else {
                //        jAlert("Invalid Map Service", "Add Map Service");
                //        console.log(err);
                //        return;
                //    }

                    

                //});

                //currentWidget.processESRIRequest(url, { f: "json" },true, deferred);


            } catch (e) {
                console.log(e);
                jAlert(e.message, currentWidget._i18n.ModuleNameLabel)

            }

        },
        /// <summary>
        /// This function is used to get the map service type and other related layer information
        /// </summary>
        /// <param name="LayerInfo">Layer Information</param>  
        /// <param name="MapServiceURL">Map Serice Url</param>
        getMapServiceTypeandTitle: function (LayerInfo, MapServiceURL)
        {
            var layerData = {
                                title: '',
                                layerType: 'tiled'
                            };

            var layerTitle = '';
            mapServiceName = MapServiceURL.split("/").reverse()[1];

            if (LayerInfo && LayerInfo.documentInfo)
                layerData.title = LayerInfo.documentInfo.Title;
            else
                layerData.title = mapServiceName;


            if (MapServiceURL.indexOf("MapServer") > 0) {
                if (LayerInfo && LayerInfo.tileInfo) {
                    layerData.layerType = 'tiled';
                }
                else {
                    layerData.layertype = 'dynamic';
                }
            }
            else if (MapServiceURL.indexOf("FeatureServer") > 0) {
                layerData.layertype = 'feature';
            }
            else if (MapServiceURL.indexOf("ImageServer") > 0) {
                layerData.layertype = 'image';
            }
            else {
                layerData.layertype = 'unknown';
            }

            return layerData;
        
        },
        /// <summary>
        /// This function is used to find the map service options i.e., where the layer is secured or not and the map Service version
        /// </summary>
        /// <param name="MapServiceURL">Map Service Url</param>  
        /// <param name="callerDeffered"></param>
        checkMapServiceSecurityandVersion: function (MapServiceURL,callerDeffered)
        {
            var currentWidget = this;
            var Result = {isPublic:false,baseVersion:"9.3",isValid:false};


            var deferred = new Deferred();
            deferred.then(function (res) {

                Result.isPublic = true;
                Result.baseVersion = "10";
                Result.isValid = true;
                Result.LayerInfo = res;

                callerDeffered.resolve(Result);

            }, function (err) {

                // This will be called when the deferred is rejected
                if (err.code == 499)//10.x Map Service ,,token required
                {
                    Result.isPublic = false;
                    Result.baseVersion = "10";
                    Result.isValid = true;
                    callerDeffered.resolve(Result);
                }
                else if (err.code == 401)//9.3 Map Service
                {

                    Result.isPublic = false;
                    Result.baseVersion = "9.3";
                    Result.isValid = true;
                    is93Service = true;
                    callerDeffered.resolve(Result);
                    //jAlert("Incompatible map service version. ArcGIS Sever 9.3 secure map services are not supported", "Add Map Service");
                    return;
                }
                else {
                    callerDeffered.reject(err);
                    Result.isValid = false;
                    //jAlert("Invalid Map Service", "Add Map Service");
                    console.log(err);
                }
            });

            currentWidget.processESRIRequest(MapServiceURL, { f: "json" }, true, deferred);
            return;
        },

        ////getMapServiceTokenandAddService:function(mapServiceURL,is93Service)
        ////{
        ////    var currentWidget = this;
        ////    var TokenServiceUrl = "";
        ////    var token = "";
        ////    var LayerInfo = null;

        ////    if (is93Service == true) {



        ////    }
        ////    else {
                
        ////        var deferredLayerInfo = new Deferred();
        ////        deferredLayerInfo.then(function (res) {
        ////            LayerInfo = res;
        ////            console.log("Layer Info");
        ////            console.log(LayerInfo);

        ////            LayerInfo = res;
        ////            currentWidget.AddMapServicetoCurrentMap(mapServiceURL, LayerInfo, token);

        ////        }, function (err) {

                    
        ////            if (err.message == "ABORTED") {
        ////                //jAlert("Add map ", "Add Map Service")
        ////            }
        ////            else {
        ////                //console.log("Unable to add Map Service. ");
        ////                console.log(err);
        ////                jAlert("Unable to add Map Service" + err, "Add Map Service");
        ////            }
        ////            // This will be called when the deferred is rejected
                    
                    
        ////        });

        ////        currentWidget.processESRIRequest(url, { f: "json" }, false, deferredLayerInfo);


        ////    }

        ////    //$(currentWidget.loginWindow).on('shown.bs.modal', function () {
        ////    //    $(currentWidget.loginWindow).find(".btnlogin").click(function (e) {
        ////    //        var userid = $(currentWidget.txtURLLoginUSER).val();
        ////    //        var pwd = $(currentWidget.txtURLLoginPWD).val();
        ////    //        if (userid.length == 0 || pwd.length == 0) {
        ////    //            jAlert("Please enter userid and password.", "Add Map Service")
        ////    //            return;
        ////    //        }
        ////    //        var deferredTokenServiceURL = new Deferred();


        ////    //        if (is93Service == true) {



        ////    //        }
        ////    //        else {
        ////    //            var indx = mapServiceURL.search("/arcgis/rest/");
        ////    //            var strLen = mapServiceURL.length;

        ////    //            if (indx == -1) {
        ////    //                alert("Invalid Url");
        ////    //                return;
        ////    //            }
        ////    //            var TokeninfoStr = mapServiceURL.slice(0, indx + 13) + "info";
        ////    //            deferredTokenServiceURL.then(function (res) {
        ////    //                    // for 10x services
        ////    //                    TokenServiceUrl = res.authInfo.tokenServicesUrl;
        ////    //                    alert(TokenServiceUrl);

        ////    //                var deferredforToken = new Deferred();
        ////    //                deferredforToken.then(function (res) {
        ////    //                    // This will be called when the deferred is resolved
                                
        ////    //                    token = res.token;
        ////    //                    alert("Token : " + token);
        ////    //                    currentWidget.AddMapServicetoCurrentMap(mapServiceURL, token);
        ////    //                    $(currentWidget.AddMapServiceDialog).modal('hide');


        ////    //                }, function (err) {
        ////    //                    // This will be called when the deferred is rejected
        ////    //                    console.log("Unable to get token. " + err);
        ////    //                    alert("Unable to get token. " + err);
        ////    //                });
        ////    //                //alert("get token:");
        ////    //                //get10xToken(TokenServiceUrl, "user1", "user1", deferredforToken);
        ////    //                currentWidget.processESRIRequest(TokenServiceUrl, 
        ////    //                                                                {
        ////    //                                                                f: "json",
        ////    //                                                                request: "getToken",
        ////    //                                                                username: userid,
        ////    //                                                                password: pwd,
        ////    //                                                                expiration: "60",
        ////    //                                                            },deferredforToken)


        ////    //            }, function (err) {
        ////    //                // This will be called when the deferred is rejected
        ////    //                console.log("Unable to get token URL. " + err);
        ////    //                alert("Unable to get token URL. " + err);
        ////    //            });

        ////    //            alert("get token URL");
        ////    //            currentWidget.processESRIRequest(TokeninfoStr, { f: "json" }, deferredTokenServiceURL);


        ////    //        }




        ////    //        // hide the dialog box
        ////    //        $(currentWidget.loginWindow).modal('hide');
        ////    //    });
        ////    //});
        
        ////},
        

        ////AddMapServicetoCurrentMap: function (MapServiceURL,LayerInfo, tokenKey) {
        ////    try {

        ////        var currentWidget = this;
        ////        var layer = null;
        ////        var layertype = 'dynamic';;
        ////        var layerTitle = 'NewMapService';
        ////        var mapServiceName = "newServiceName";
        ////        var layerOptions = {};
        ////        if (tokenKey!= null)
        ////            layerOptions.token = tokenKey;

        ////        mapServiceName = MapServiceURL.split("/").reverse()[1];

        ////        console.log("Layer Info-Log-" + mapServiceName);
        ////        console.log(LayerInfo);

        ////        //var content = data;
        ////        if (MapServiceURL.indexOf("MapServer") > 0) {
        ////            if (LayerInfo && LayerInfo.tileInfo) {
        ////                layer = new ArcGISTiledMapServiceLayer(MapServiceURL);
        ////                layertype = 'tiled';
        ////                //get the mapservice name
        ////            }
        ////            else {
        ////                layer = new ArcGISDynamicMapServiceLayer(MapServiceURL);
        ////                layertype = 'dynamic';
        ////            }
        ////        }
        ////        else if (MapServiceURL.indexOf("FeatureServer") > 0) {
        ////            layertype = 'feature';
        ////            layer = new FeatureLayer(MapServiceURL, {
        ////                                            mode: FeatureLayer.MODE_SELECTION,
        ////                                            outFields: ["*"],
        ////                                        });
        ////        }
        ////        else if (MapServiceURL.indexOf("ImageServer") > 0) {
        ////            layertype = 'image';
        ////            var params = new ImageServiceParameters();
        ////            params.noData = 0;
        ////            layer = new ArcGISImageServiceLayer(MapServiceURL, {
        ////                imageServiceParameters: params,
        ////                opacity: 0.75
        ////            });
        ////        }
        ////        else {
        ////            alert("Map Service is of not supported type. " + MapServiceURL)
        ////            return;
        ////        }

        ////        var h = layer.on('update', function (evt) {

        ////            jAlert('Map Service added successfully', 'Add Map Service');

        ////            //call the refresh event on map legend
        ////            topic.publish('mapLegend/refresh', 'refresh');
        ////            if (LayerInfo && LayerInfo.documentInfo)
        ////                layerTitle = LayerInfo.documentInfo.Title;

        ////            if (layerTitle.length == 0)
        ////                layerTitle = mapServiceName;

        ////            topic.publish('LayerControl/layer-add',
        ////                              {
        ////                                  type: layertype,
        ////                                  layer: layer,
        ////                                  title: layerTitle,
        ////                                  controlOptions: {
        ////                                      swipe: false
        ////                                  }
        ////                              });



        ////            h.remove();
        ////        });

        ////        //add the layet to the Map control
        ////        currentWidget.map.addLayer(layer);
                

        ////    } catch (e) {
        ////        console.log(e);
        ////        alert(e.message);
        ////    }
                

        ////},

       


       
        //addNewServiceToMap2:function()
        //{
        //    try {
                
        //        var layer;
        //        var currentWidget = this;

        //        //$(currentWidget.loginWindow).modal('show');
        //        //return;
        //        var url;
        //        if ($(currentWidget.ANS_radServer).is(":checked")) {                    
        //             url = currentWidget.tree.attr("selectedItem").serviceUrl + "/" + currentWidget.tree.attr("selectedItem").type;
        //        }
        //        else {
        //            url = $(currentWidget.ANS_txtURL).val();
        //            if (url == "") {
        //                alert("Please enter the service URL to add.");
        //                return;
        //            }
        //        }
                
             
        //        if (url.indexOf("MapServer") > 0 || url.indexOf("FeatureServer") > 0 || url.indexOf("ImageServer") > 0) {
        //            //get the url 
        //            url = url + "?f=json";

        //            var isExist = false;
        //            dojo.map(currentWidget.map.layerIds, function (layerId) {

        //                var layerDtls = currentWidget.map.getLayer(layerId);
        //                if (layerDtls.url == url) {
        //                    jAlert("Map Service is already added to the map","Add Map Service")
        //                    isExist = true;
        //                }
        //            });
        //            if (isExist) {
        //                return;
        //            }

        //            var URL = urlUtils.urlToObject(url);

        //            var requestHandle = esriRequest({
        //                "url": URL.path,
        //                "content": URL.query
        //            });


        //            requestHandle.then(
        //              function (data) {
                        
        //                  var layertype = 'tiled';;                          
        //                  var layerTitle = 'defaultName';                        
        //                  var content = dojoJson.toJson(data, true);
                          

        //                  //var content = data;
        //                  if (url.indexOf("MapServer") > 0) {
        //                      if (content.indexOf("tileInfo") > 0) {
        //                          layer = new ArcGISTiledMapServiceLayer(url);
        //                          layertype = 'tiled';
                                  
        //                      }
        //                      else {
        //                          layer = new ArcGISDynamicMapServiceLayer(url, {
        //                              opacity: 0.8,
                                   
        //                          });
        //                          layertype = 'dynamic';
        //                      }
        //                  }
        //                  if (url.indexOf("FeatureServer") > 0) {
        //                      layertype = 'feature';
        //                      layer = new FeatureLayer(url, {
        //                          mode: FeatureLayer.MODE_SELECTION,
        //                          outFields: ["*"],
                                  
        //                      });
        //                  }
        //                  if (url.indexOf("ImageServer") > 0) {
        //                      layertype = 'image';
        //                      var params = new ImageServiceParameters();
        //                      params.noData = 0;
        //                      layer = new ArcGISImageServiceLayer(url, {
        //                          imageServiceParameters: params,
        //                          opacity: 0.75
        //                      });
        //                  }
        //                  layer.id = data.layers[0].name;
        //                  var h = layer.on('load', function (evt) {

                              
        //                      //call the refresh event on map legend
        //                      topic.publish('mapLegend/refresh', 'refresh');
        //                      if (data.documentInfo)
        //                          layerTitle = data.documentInfo.Title;
        //                      else {
        //                          layerTitle='DefaultName';
        //                      }
                              
        //                      topic.publish('LayerControl/layer-add',
        //                                        {
        //                                            layer: layer,
        //                                            title: layerTitle,
        //                                            type: layertype,
        //                                            controlOptions: {
        //                                                swipe: false
        //                                            }
        //                                        });

                             

        //                      h.remove();

        //                      //if (layer.initialExtent) {
        //                      //    currentWidget.map.setExtent(layer.initialExtent);
        //                      //}
        //                  });
                         
        //                  console.log("Adding Layer" + layer);
        //                  currentWidget.map.addLayer(layer);
                        
        //                  //currentWidget.showgrowlMessage("","success");
        //                  jAlert('Map Service added successfully', 'Add Map Service');
        //                  $(currentWidget.NewLayerURL).value = "";
        //                  $(currentWidget.AddMapServiceDialog).modal('hide');
                          
        //              },
        //              function (error) {
        //                  alert("Error Adding Map Service." + error.message)
        //                  console.log("Error: ", error.message);
        //                  console.log("Error: ", error);
        //              }
        //            );



        //        }
               
        //        else {
        //            //currentWidget.showgrowlMessage("The selected/entered URL is not a valid map service.","info")
        //            jAlert('The selected/entered URL is not a valid map service','Add Map Service');
        //            return;
        //        }


        //    }
        //    catch (e) {
        //        console.log(e);
        //    }
        //},

        
        /// <summary>
        /// This function is used to add the selected map service to the map
        /// </summary>
        /// <param name="MapServiceURL">Map Serivce rest Url</param>  
        /// <param name="mapServiceType">Map Service Type</param>
        /// <param name="MapServiceTitle">Map Service Title</param>
        AddSelectedMapServicetoCurrentMap: function (MapServiceURL,mapServiceType,MapServiceTitle) {
            try {

                var currentWidget = this;
                var layer = null;
                var mapServiceName = "newServiceName";

                mapServiceName = MapServiceURL.split("/").reverse()[1];

                if (mapServiceType == "tiled")
                {
                    layer = new ArcGISTiledMapServiceLayer(MapServiceURL);
                }
                else if (mapServiceType == "dynamic")
                {
                    layer = new ArcGISDynamicMapServiceLayer(MapServiceURL);
                    layertype = 'dynamic';
                }
                else if (mapServiceType == "feature") {
                    layer = new FeatureLayer(MapServiceURL, {
                        mode: FeatureLayer.MODE_SELECTION,
                        outFields: ["*"],
                    });
                }
                else if (mapServiceType == "image") {
                    var params = new ImageServiceParameters();
                    params.noData = 0;
                    layer = new ArcGISImageServiceLayer(MapServiceURL, {
                        imageServiceParameters: params,
                        opacity: 0.75
                    });
                }
                else {
                    jAlert(currentWidget._i18n.NotSupportMSLabel + MapServiceURL, currentWidget._i18n.ModuleNameLabel)
                    return;
                }
                var addedLayer;

                var mapevent = currentWidget.map.on('layer-add-result',
                    function (evt)
                    {
                        console.log("Layer added result");
                        
                        mapevent.remove();
                        console.log(evt);

                        if (evt.error != null) {
                            alert(evt.error.message);
                            return;
                        }

                        
                        //call the refresh event on map legend
                        //topic.publish('mapLegend/refresh', 'refresh');
                    
                        if (MapServiceTitle == null || MapServiceTitle.length == 0)
                            MapServiceTitle = mapServiceName;

                        topic.publish('LayerControl/layer-add',
                                          {
                                              type: mapServiceType,
                                              layer: evt.layer,
                                              title: MapServiceTitle,
                                              controlOptions: {
                                                  swipe: false
                                              }
                                          });


                        jAlert(currentWidget._i18n.MSSucceessMsg, currentWidget._i18n.ModuleNameLabel);
                    });

                //add the layet to the Map control
                 addedLayer = currentWidget.map.addLayer(layer);
                

            } catch (e) {
                console.log(e);
                alert(e.message);
            }


        },
        /// <summary>
        /// This event is used to display the add map service dialogbox if user wants to add a service to the map
        /// </summary>      
        btnClick_displayMapServicesDialog: function (e)
        {
            topic.publish('mapClickMode/setCurrent', 'AddMapService');
            var currentWidget = this;
            //clear the controls to default state
            $(currentWidget.ANS_txtURL).val("");

            currentWidget.currentCredentialObject = null;
            if ($(currentWidget.ANS_Treeview).children().length == 1) {
                var treeWidget = registry.byNode($(currentWidget.ANS_Treeview).children()[0]);
                if (treeWidget)
                    treeWidget.destroy(false);
            }
           
            $(currentWidget.ANS_selectServer).val("");
            $(currentWidget.AddMapServiceDialog).fadeIn(1000);

        },
        /// <summary>
        /// This event is used to close the add map service dialogbox 
        /// </summary> 
        btnClick_CloseMapServicesDialog: function () {
            var currentWidget = this;

            $(currentWidget.AddMapServiceDialog).fadeOut("slow");
        },
        /// <summary>
        /// This event is used to display various options to add map service. i.e.,if user selects the from server option, the sysem will display available servers in a drop
        /// down list or if the user selects from url option , the system displays a textbox where user can enter the map service url
        /// </summary> 
        ServerUIOptions_OnChange: function () {
           
            try{
            var currentWidget = this;
            if($(currentWidget.ANS_radServer)[0].checked)
            {
                $(currentWidget.ANS_tblservices).css("display", "block");
                $(currentWidget.ANS_tblURL).css("display", "none");
                currentWidget.AddMapServiceMode = "SERVER";

            }
            else
            {
                $(currentWidget.ANS_tblservices).css("display", "none");
                $(currentWidget.ANS_tblURL).css("display", "block");
                currentWidget.AddMapServiceMode = "URL";
            }
            }
            catch(e)
            {
                console.log(e);
            }

        },
        /// <summary>
        /// This event is used to display the secure services when the user wants to add the secured services of the selected server.
        /// </summary> 
        btnShowSecureServicesClick: function (evt) {
            var currentWidget = this;

            try {

                //for federated servers calling the signin will rediret to the login page and returns the controls
                //back to the calling page after signin operation
                require([
                        "esri/arcgis/Portal", 
                ], function (arcgisPortal) {

                    var serverUrl = "https://smartgeoapps.com/arcgis";
                    if (window.location.hostname == "localhost") {
                        serverUrl = "https://smartgeoapps.com/arcgis";
                    }
                    else {
                        serverUrl = "https://" + window.location.hostname + "/arcgis";
                    }


                    var portal = new arcgisPortal.Portal(serverUrl);
                    portal.signIn().then(function (loggedInUser) {
                        console.log(loggedInUser);
                        //alert(loggedInUser);
                    }, function (e)
                    {
                        console.log(e);
                    });

                   
                });

                return;


                //var gisServerIndex = $(currentWidget.ANS_selectServer).find("option:selected").index();

                //if (gisServerIndex == -1 || gisServerIndex == null) {
                //    jAlert(currentWidget._i18n.SelectServerLabel, currentWidget._i18n.ModuleNameLabel);
                //    return;
                //}


                //var serverUrl = $(currentWidget.ANS_selectServer).val();
                //var TokenServiceUrl = $(currentWidget.ANS_selectServer).find("option:selected").attr("tokenService");
                

                
                //var currentServerInfo = currentWidget.config.serverDetails[gisServerIndex];
                //console.log("current server info");
                //console.log(currentServerInfo);
                //if (currentServerInfo.serverInfo == null) {
                //    jAlert(currentWidget._i18n.ServerSSLabel, currentWidget._i18n.ModuleNameLabel);
                //    return;
                //}
              

                //var def = esriId.signIn(currentServerInfo.webAdapterUrl, currentServerInfo.serverInfo);
                ////var def = esri.id.generateToken(currentServerInfo.serverInfo, { "username": "srvuser", "password": "P@ssw0rd" });
                //def.then(
                //        function (tokenInfo) {

                //            console.log("credential object");
                //            console.log(tokenInfo);
                //            currentWidget.currentCredentialObject = tokenInfo;

                //            var idObject = {};
                //            idObject.serverInfos = [currentServerInfo.serverInfo];
                //            var credentials = {};
                            
                //            var creationTime = (new Date).getTime();
                //            //calculate the token expiration based on short lived token validity  
                //            var expirationTime = creationTime + (currentServerInfo.serverInfo.shortLivedTokenValidity * 60000);

                //            credentials.userId = tokenInfo.userId;
                //            credentials.server = currentServerInfo.webAdapterUrl, //document.location.protocol + "//smartgeoApps.com/arcgis";
                //            credentials.token = tokenInfo.token;
                //            credentials.expires = expirationTime;
                //            credentials.ssl = false;
                //            credentials.scope = "server";
                //            credentials.validity = 720;
                //            credentials.creationTime = creationTime;

                            
                //            idObject.credentials = [credentials];
                //            esri.id.initialize(idObject); //register the token along with server information
                //            esri.id.tokenValidity = 720;


                //            var ServersServicesRequest = esriRequest({
                //                url: serverUrl,
                //                content: { f: "json", token: currentWidget.currentCredentialObject.token },
                //                handleAs: "json",
                //                callbackParamName: "callback"
                //            }, { disableIdentityLookup: false });


                //            ServersServicesRequest.then(function (response) {
                //                //clear the list
                                
                //                //$(currentWidget.ANS_Treeview).empty();
                //                if ($(currentWidget.ANS_Treeview).children().length == 1) {
                //                    var treeWidget = registry.byNode($(currentWidget.ANS_Treeview).children()[0]);
                //                    if (treeWidget)
                //                        treeWidget.destroy(false);
                //                }
                                
                //                currentWidget.createMapServicesTreeview(response, serverUrl, true);
                //            }, function (error) {
                //                jAlert(error.message, currentWidget._i18n.ModuleNameLabel);
                //                console.log(error);
                //            });


                //        }
                //        , function (error) {
                //            console.log(error);
                //            if (error.message != "ABORTED")
                //                jAlert(error.message, currentWidget._i18n.ModuleNameLabel);
                //        });


            } catch (e) {
                alert(e.message);
                console.log(e);
            }
            


            
        },

        selectServerChange_displayServerMapServicesList: function (evt)
        {
            try {
               
                var disableIdentityFlag = true;
                var currentWidget = this;

                currentWidget.currentCredentialObject = null;
                if ($(currentWidget.ANS_Treeview).children().length == 1) {
                    var treeWidget = registry.byNode($(currentWidget.ANS_Treeview).children()[0]);
                    if (treeWidget)
                        treeWidget.destroy(false);
                }
                //$(currentWidget.ANS_Treeview).empty();
                var serverUrl = $(currentWidget.ANS_selectServer).val();
                if (serverUrl == "") {
                    //jAlert("Select the Server.", "Add Map Service");
                    $(currentWidget.btnShowSecureServices).addClass('hide');
                    return;
                }

                var cookieValue = dojocookie("esri_auth");
                if (cookieValue == null)
                    disableIdentityFlag = true;
                else
                    disableIdentityFlag = false;

                if (cookieValue != null) //if user is already logged in no need to show the secure services button
                {
                    $(currentWidget.btnShowSecureServices).addClass('hide');
                }
                else if ($(currentWidget.ANS_selectServer).find("option:selected").text() == "ADSDI Server") {
                    $(currentWidget.btnShowSecureServices).addClass('hide');
                }
                else {
                    $(currentWidget.btnShowSecureServices).removeClass('hide');
                }

                console.log("target URL" + serverUrl);

                

                var ServersServicesRequest = esriRequest({
                    url: serverUrl,
                    content: { f: "json" },
                    handleAs: "json",
                    callbackParamName: "callback"
                }, { disableIdentityLookup: disableIdentityFlag });

                ServersServicesRequest.then(function (response) {
                    currentWidget.createMapServicesTreeview(response, serverUrl, !disableIdentityFlag);
                }, function (error) {
                    
                    console.log(error);
                    alert(error.message);
                });

               
            }
            catch (e) {
                alert(e.message);
                console.log(e);
            }
        },

        /// <summary>
        /// This function is used to create the treeview with the available services
        /// </summary> 
        createMapServicesTreeview: function (objectRootNodes, serviceUrl, listSecureServices) {
            try {
                var currentWidget = this;
                var idnum = 0;
                require([
                        "dojo/_base/declare", "dojo/_base/window", "dojo/store/Memory",
                        "dijit/tree/ObjectStoreModel", "dijit/Tree", "dojo/Deferred", "dijit/form/CheckBox",
                        "dojo/domReady!"
                ], function (declare, win, Memory, ObjectStoreModel, Tree, Deferred) {

                    var treedata = new Array();
                    treedata.push({ 'id': 0, 'label': 'Services', 'children': true, 'parentUrl': serviceUrl });

                    var store = new Memory({
                        identifier: 'id',
                        label: 'displaylabel',
                        data: treedata,
                        getChildren: function (object) {
                            //console.log(object);
                            var url;
                            //alert(object.type);
                            if (object.id == 0) {
                                url = object.parentUrl;
                            }
                            else if (object.type == "folder") {
                                url = object.parentUrl + "/" + object.labelOrg;
                            }
                            else {
                                //alert("self- no children");
                                return object;
                            }

                            var deferred = new Deferred();
                            var content = {};

                            if (currentWidget.currentCredentialObject == null) {
                                content = {f:"json"}
                            }
                            else {
                                content = { f: "json", token: currentWidget.currentCredentialObject.token }
                            }


                            var requestHandle = esriRequest({
                                disableIdentityLookup:false,
                                "url": url,
                                "content": content,
                                "callbackParamName": "callback"
                            },
                                { disableIdentityLookup: !listSecureServices });

                            requestHandle.then(function (response) {

                                var subnodes = new Array();
                                if (typeof (response.folders) != "undefined") {
                                    if (response.hasOwnProperty("folders") && response.folders.length > 0) {
                                        for (var i = 0; i < response.folders.length; i++) {
                                            var treeEntry = {
                                                'id': (idnum + 1), 'label': response.folders[i], 'parent': object.id,
                                                'children': true, 'serviceUrl': serviceUrl + "/" + object.label, 'type': 'folder', 'parentUrl': object.parentUrl, 'labelOrg': response.folders[i]
                                            };
                                            subnodes.push(treeEntry);
                                            idnum++
                                        }
                                    }
                                }
                                if (typeof (response.services) != 'undefined') {
                                    if (response.services.length > 0) {
                                        for (var i = 0; i < response.services.length; i++) {
                                            if (response.services[i].type == "MapServer" || response.services[i].type == "ImageServer") // no need for feature serrver-|| response.services[i].type == "FeatureServer"
                                            {

                                                if (response.services[i].name == "Public/Farms" ||
                                                    response.services[i].name == "Public/AdminBoundaries")
                                                    continue;

                                                var treeEntry = {
                                                    'id': (idnum + 1), 'label': response.services[i].name, 'parent': object.id,
                                                    'children': false, 'serviceUrl': serviceUrl + "/" + response.services[i].name, 'type': response.services[i].type, 'parentUrl': object.parentUrl, 'labelOrg': response.services[i].name
                                                };
                                                subnodes.push(treeEntry);
                                                idnum++;
                                            }
                                        }
                                    }
                                }

                                deferred.resolve(subnodes);


                            }, function (error) {
                                
                                
                                if (error.message == "Token Required")
                                {
                                    jAlert("User doesnt have permissions to access the selected services.\n Please login to the system with appropriate user credentails or contact Administrator");
                                }
                                else if (error.code ==499 || error.message == "ABORTED"){
                                    return; //if user cancelled the login process
                                }
                                else
                                {
                                    //jAlert("Error occurred while loading map layers into listbox:" + error.message);
                                    jAlert(error.message);
                                }
                                console.log(error);
                                //deferred.reject(error);
                                //LogError("Error occurred while loading map layers into listbox:", "The application was unable to load the map layers. " + error.message, true);
                                //resolve fail
                                deferred.resolve(object);
                            });

                            return deferred;
                        }
                    });

                    //console.log(store);

                    //Create the model
                    var model = new ObjectStoreModel({
                        store: store,
                        query: { id: 0 },
                        deferItemLoadingUntilExpand: true,
                        labelAttr: "label"
                    });

                    // Create the Tree.
                    currentWidget.tree = new Tree({
                        // id:"ANS_Tree",
                        getIconClass: function (/*dojo.store.Item*/ item, /*Boolean*/ opened) {
                            //console.log(item);
                            //console.log(this.model.mayHaveChildren(item));
                            if (item) {
                                if (item.children) {
                                    return opened ? "dijitFolderOpened" : "dijitFolderClosed";
                                }
                                else
                                    return "dijitLeaf";

                            }
                        },
                        model: model,
                    });

                    $(currentWidget.ANS_Treeview)[0].appendChild(currentWidget.tree.domNode);

                });
            }
            catch (e) {
                console.log(e);
            }
        },

        btnURLLoginClick: function () {
            try {

                var currentWidget = this;
                var userid = $(currentWidget.txtURLLoginUSER).val();
                var pwd = $(currentWidget.txtURLLoginPWD).val();



                var serverInfo = {
                    adminTokenServiceUrl: "",
                    currentVersion: "10.21",
                    server: "http://sampleserver6.arcgisonline.com/arcgis/services",
                    shortLivedTokenValidity: "60",
                    tokenServiceUrl: "https://sampleserver6.arcgisonline.com/arcgis/tokens/"
                };
                var userinfo = { username: "user1", password: "user1" };
                var defLogin = esriId.generateToken(serverInfo, userinfo);
                console.log("print cred");
                //alert(defLogin);
                console.log(defLogin);

                defLogin.then(function (res) {
                    // This will be called when the deferred is resolved
                    alert("LOGIN TOKEN : ");
                    console.log(res);
                    alert(res);

                    var token = {
                        "server": "http://sampleserver6.arcgisonline.com/arcgis/services",
                        "userId": "user1",
                        "token": res.token,
                        "ssl": false,
                        "expires": res.expires
                    };

                    kernel.id.registerToken(token);


                }, function (err) {
                    // This will be called when the deferred is rejected
                    console.log("LOGIN. " + err);
                    alert("LOGIN. " + err);
                });



                alert("Logged in");
                //$(currentWidget.loginWindow).modal('hide');


            } catch (e) {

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