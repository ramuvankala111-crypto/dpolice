
//var CurrentMapHostName = document.location.protocol + "//" + "aeadgisap10-afs.adfca.ae";
var CurrentMapHostName = "https://gis2.smartgeoapps.com";
configOptions = {

    CurrentMap: null,
    CurrentMapCommand: 'nocommand',
    CurrentMapDefaultCommand: 'nocommand',   
    geometryService: CurrentMapHostName + "/arcgis/rest/services/Utilities/Geometry/GeometryServer",
    
    basemapUrlVector: document.location.protocol + "//geoportal.abudhabi.ae/rest/services/BaseMapEnglish/MapServer",
    basemapUrlSatelite: document.location.protocol + "//geoportal.abudhabi.ae/rest/services/BaseMapSatellite50cm/MapServer",
    basemapUrlArabic: document.location.protocol + "//geoportal.abudhabi.ae/rest/services/BaseMapArabic/MapServer",
       
    currentBasemap :[],
    mapCenter: [55.228571, 25.156020],
    Zoom: 13,
    zoneurl: "https://gis3.smartgeoapps.com/server/rest/services/ADM/AdminBoundaries/MapServer/0",
    sectorurl: "https://gis3.smartgeoapps.com/server/rest/services/ADM/AdminBoundaries/MapServer/1",
    pumpstationurl: "https://gis3.smartgeoapps.com/server/rest/services/ADM/MBZC_IR/MapServer/17",
    OMcontract:"https://gis3.smartgeoapps.com/server/rest/services/ADM/OM_Contract/MapServer/0",
    HayCenterFields: {
        "NAME_EN": 'Name', "DISTRICT_EN": "District", "COMMUNITY_EN": "Community", "Clinic_Name": "Near Clinic",
        "Clinic_staff": "Clicnic Staff", "FService_Name": "Near FarmerSevice", "FService_staff": "FarmerService Staff",
        "Cservice_Name": "CustomerService Name", "CService_staff": "CustomerService Staff",
    },
   
    operationalLayers: [
         {
             type: 'dynamic',
             url: "https://gis3.smartgeoapps.com/server/rest/services/DubaiPolice/Camera/MapServer",
             title: 'Camera',
             slider: true,
             noLegend: false,
             collapsed: false,
             sublayerToggle: true, //true to automatically turn on sublayers
             identify: true,
             layerDefs: false,
             options: {
                 id: 'Camera',
                 className: 'Camera',
                 opacity: 1.0,
                 visible: true

             },
             identifyLayerInfos: {
                 layerIds: [0]
             },
             layerControlLayerInfos: {
                 swipe: false,
                 metadataUrl: true,
                 expanded: true
             }

         },
                        {
                            type: 'dynamic',
                            url: "https://gis3.smartgeoapps.com/server/rest/services/DubaiPolice/Incident/MapServer",
                            title: 'Incident',
                            slider: true,
                            noLegend: false,
                            collapsed: false,
                            sublayerToggle: true, //true to automatically turn on sublayers
                            identify: true,
                            layerDefs: false,
                            options: {
                                id: 'Incident',
                                className: 'Incident',
                                opacity: 1.0,
                                visible: true

                            },
                            identifyLayerInfos: {
                                layerIds: [0]
                            },
                            layerControlLayerInfos: {
                                swipe: false,
                                metadataUrl: true,
                                expanded: true
                            }

                        },
    {
        type: 'dynamic',
        url: "https://gis3.smartgeoapps.com/server/rest/services/DubaiPolice/PoliceCars/MapServer",
        title: 'PoliceCars',
        slider: true,
        noLegend: false,
        collapsed: false,
        sublayerToggle: true, //true to automatically turn on sublayers
        identify: true,
        layerDefs: false,
        options: {
            id: 'PoliceCars',
            className: 'PoliceCars',
            opacity: 1.0,
            visible: true

        },
        identifyLayerInfos: {
            layerIds: [0]
        },
        layerControlLayerInfos: {
            swipe: false,
            metadataUrl: true,
            expanded: true
        }

    },

    {
        type: 'dynamic',
        url: "https://gis3.smartgeoapps.com/server/rest/services/DubaiPolice/PoliceStations/MapServer",
        title: 'PoliceStations',
        slider: true,
        noLegend: false,
        collapsed: false,
        sublayerToggle: true, //true to automatically turn on sublayers
        identify: true,
        layerDefs: false,
        options: {
            id: 'PoliceStations',
            className: 'PoliceStations',
            opacity: 1.0,
            visible: true

        },
        identifyLayerInfos: {
            layerIds: [0]
        },
        layerControlLayerInfos: {
            swipe: false,
            metadataUrl: true,
            expanded: true
        }

    },
   
     {
         type: 'dynamic',
         url: "https://gis3.smartgeoapps.com/server/rest/services/DubaiPolice/Drones/MapServer",
         title: 'Drones',
         slider: true,
         noLegend: false,
         collapsed: false,
         sublayerToggle: true, //true to automatically turn on sublayers
         identify: true,
         layerDefs: false,
         options: {
             id: 'Drones',
             className: 'Drones',
             opacity: 1.0,
             visible: true

         },
         identifyLayerInfos: {
             layerIds: [0]
         },
         layerControlLayerInfos: {
             swipe: false,
             metadataUrl: true,
             expanded: true
         }

     },

     {
         type: 'dynamic',
         url: "https://gis3.smartgeoapps.com/server/rest/services/DubaiPolice/WeatherStations/MapServer",
         title: 'WeatherStations',
         slider: true,
         noLegend: false,
         collapsed: false,
         sublayerToggle: true, //true to automatically turn on sublayers
         identify: true,
         layerDefs: false,
         options: {
             id: 'WeatherStations',
             className: 'WeatherStations',
             opacity: 1.0,
             visible: true

         },
         identifyLayerInfos: {
             layerIds: [0]
         },
         layerControlLayerInfos: {
             swipe: false,
             metadataUrl: true,
             expanded: true
         }

     }

    ],
    widgets: {
        print: {
            include: true,
            title: 'Print',
            options: {

                printTaskURL: "https://gis3.smartgeoapps.com/server/rest/services/Utilities/PrintingTools/GPServer/Export%20Web%20Map%20Task",
                copyrightText: 'Copyright 2014',
                authorText: 'ADM',
                defaultTitle: 'Viewer Map',
                defaultFormat: 'PDF',
                defaultLayout: 'Letter ANSI A Landscape'
            }
        },
        addMapService:
            {
                options:
                    {
                        serverDetails:
                            [
                              
                                {
                                    name: "ADFCA Server",
                                    serverUrl: CurrentMapHostName+"/arcgis/rest/services",
                                    webAdapterUrl: CurrentMapHostName+"/arcgis",
                                    tokenService: CurrentMapHostName+"/arcgis/tokens/",
                                    serverInfo: {
                                        server: CurrentMapHostName+"",
                                        tokenServiceUrl: "https://"+CurrentMapHostName+"/arcgis/tokens/",
                                        adminTokenServiceUrl: CurrentMapHostName+"/arcgis/admin/generateToken",
                                        shortLivedTokenValidity: 60,
                                        currentVersion: 10.3,
                                        hasServer: true,
                                    },

                                },
                                {
                                    name:"ADSDI Server",
                                    serverUrl: document.location.protocol + "//geoportal.abudhabi.ae/rest/services",
                                    serverInfo:null,
                                },
                               
                            ]
                    }
            },
        eMail:
            {
                include: true,
                title: 'eMail Map',
                options: {
                    printTaskURL: CurrentMapHostName+'/arcgis/rest/services/Utilities/PrintingTools/GPServer/Export%20Web%20Map%20Task',
                    layout: 'MAP_ONLY',
                    format: 'PNG32',
                    preserveScale: false,
                }
            },

        basemapGallery: {
            showCustomBasemaps: false,
            showEsriDefaultBasemaps: true,
            title: 'BasemapGallery',
            id: 'basemapGallery',
            basemaps: [
        {
            url: [document.location.protocol + "//server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer"],
            thumbnailUrl: '//www.arcgis.com/sharing/rest/content/items/86de95d4e0244cba80f0fa2c9403a7b2/info/thumbnail/tempimagery.jpg',
            id: "Imagery",
            title: "Imagery",
            include: true
        },
            {
                url: [document.location.protocol + "//server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer", document.location.protocol + "//services.arcgisonline.com/arcgis/rest/services/Reference/World_Boundaries_and_Places/MapServer",
                    document.location.protocol + "//server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Transportation/MapServer"],
                thumbnailUrl: '//www.arcgis.com/sharing/rest/content/items/413fd05bbd7342f5991d5ec96f4f8b18/info/thumbnail/imagery_labels.jpg',
                id: "ImageryLabels",
                title: "Imagery with Labels",
                include: true
            },
            {
                url: [document.location.protocol + "//server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer"],
                thumbnailUrl: '//www.arcgis.com/sharing/rest/content/items/d8855ee4d3d74413babfb0f41203b168/info/thumbnail/world_street_map.jpg',
                id: "StreetMap",
                title: "Streets",
                include: true
            },
            {
                url: [document.location.protocol + "//services.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer"],
                thumbnailUrl: '//www.arcgis.com/sharing/rest/content/items/6e03e8c26aad4b9c92a87c1063ddb0e3/info/thumbnail/topo_map_2.jpg',
                id: "TopographicMap",
                title: "Topographic",
                include: true
            },
            {
                url: [document.location.protocol + "//services.arcgisonline.com/arcgis/rest/services/Canvas/World_Dark_Gray_Base/MapServer"],
                thumbnailUrl: '//www.arcgis.com/sharing/rest/content/items/25869b8718c0419db87dad07de5b02d8/info/thumbnail/DGCanvasBase.png',
                id: "DarkGrayCanvas",
                title: "Dark Gray Canvas",
                include: true
            },
            {
                url: [document.location.protocol + "//services.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer"],
                thumbnailUrl: '//www.arcgis.com/sharing/rest/content/items/8b3b470883a744aeb60e5fff0a319ce7/info/thumbnail/light_gray_canvas.jpg',
                id: "LightGrayCanvas",
                title: "Light Gray Canvas",
                include: true
            },
            {
                url: [document.location.protocol + "//services.arcgisonline.com/ArcGIS/rest/services/NatGeo_World_Map/MapServer"],
                thumbnailUrl: '//www.arcgis.com/sharing/rest/content/items/509e2d6b034246d692a461724ae2d62c/info/thumbnail/natgeo.jpg',
                id: "NationalGeographic",
                title: "National Geographic",
                include: true
            },
            {
                url: [document.location.protocol + "//services.arcgisonline.com/ArcGIS/rest/services/World_Terrain_Base/MapServer", document.location.protocol + "//services.arcgisonline.com/ArcGIS/rest/services/Reference/World_Reference_Overlay/MapServer"],
                thumbnailUrl: '//www.arcgis.com/sharing/rest/content/items/aab054ab883c4a4094c72e949566ad40/info/thumbnail/terrain_labels.jpg',
                id: "TerrainwithLabels",
                title: "Terrain with Labels",
                include: true
            },
            {
                url: [document.location.protocol + "//services.arcgisonline.com/arcgis/rest/services/Ocean/World_Ocean_Base/MapServer"],
                thumbnailUrl: '//www.arcgis.com/sharing/rest/content/items/48b8cec7ebf04b5fbdcaf70d09daff21/info/thumbnail/tempoceans.jpg',
                id: "Oceans",
                title: "Oceans",
                include: true
            },
            ]
        },
        layerControl: {
            include: true,
            id: 'layerControl',
            title: 'Layers',
            options: {
                map: true,
                layerControlLayerInfos: true,
                separated: true,
                vectorReorder: true,
                overlayReorder: true
            }
        },
        navigation:
            {
                include: true,
                id: 'navigation',
                title: 'Navigation',
                options:
                    {                        
                        vectorBasemapUrl: document.location.protocol + "//geoportal.abudhabi.ae/rest/services/BaseMapEnglish/MapServer",
                        satelliteBasemapUrl: document.location.protocol + "//geoportal.abudhabi.ae/rest/services/BaseMapSatellite50cm/MapServer"                            
                    }
            },
        GotoXY:
        {
            minLong: 49.1738,
            minLat: 19.2723,
            maxLong: 59.6476,
            maxLat: 29.5725,


        },
        facilityfinder:
            {
                include: true,
                id: 'facilityfinder',
                title: 'Facility Finder',
                options:
                    {
                        RegionUrl: CurrentMapHostName+"/arcgis/rest/services/Public/ADFCAFacilities/MapServer/22",
                        RegionField: "REGION_EN",
                        DistrictUrl: CurrentMapHostName+"/arcgis/rest/services/Public/ADFCAFacilities/MapServer/21",
                        DistrictField: "DISTRICT_EN",
                        CommunityUrl: CurrentMapHostName+"/arcgis/rest/services/Public/ADFCAFacilities/MapServer/20",
                        CommunityField: "COMMUNITY_EN",
                        facilityTypeUrl: CurrentMapHostName+"/arcgis/rest/services/Public/ADFCAFacilities/MapServer/",
                        FacilityServiceField: "SERVICE_EN",                       
                        facilitiesMapService: CurrentMapHostName+"/arcgis/rest/services/Public/ADFCAFacilities/MapServer",
                        primarykeyColumn: "OBJECTID",
                      
                    }
            },

        

        search:
             {
                 include: true,
                 id: 'search',
                 title: 'Search',
                 options:
                 {
                     findTaskURL: CurrentMapHostName+"/arcgis2/rest/services/Public/ADFCAFacilities/MapServer",
                     findTaskLayerIds: [0, 1, 2, 3],
                     findTaskSearchFields: ["OFFICE_NAME_EN ", "NAME_EN", "CUST_SER_CENTER_NAME_EN", "SLAUGHTER_HOUSE_NAME_EN"],
                     primarykeyColumn: 'OBJECTID',
                     displayFieldsFormat:
                         {
                             field1: { 'label': 'LAYER NAME', 'field': 'layername', 'width': '150px','sortable':true },
                             field2: { 'label': 'LAYER ID', 'field': 'layerid', 'width': '100px', 'sortable': true },
                             field3: { 'label': 'FIELD NAME', 'field': 'fieldName', 'width': '100px', 'sortable': true },
                             field4: { 'label': 'FIELD VALUE', 'field': 'fieldValue', 'width': '100px', 'sortable': true },


                         }
                 }

             },
        
        spatialSearch:
            {
                include: true,
                id: 'search',
                title: 'Spatial Search',
               
            },
        zoneSearch:
           {
               include: true,
               id: 'search',
               title: 'Search By Zone',

           },
        roadSearch:
            {
                include: true,
                id: 'search',
                title: 'Search By Road',

            },
        pumpstationsSearch:
           {
               include: true,
               id: 'search',
               title: 'Search By PumpStation',

           },
        parksSearch:
           {
               include: true,
               id: 'search',
               title: 'Search By Parks',

           },
        contractSearch:
          {
              include: true,
              id: 'search',
              title: 'Search By O&M Contract',

          },
       
       
        overview:
            {
                include: true
            },
        locateNode:
            {
                include: false
            },
        homeButton:
            {
                include: true
            },
        scalebar:
            {
                include: true
            }
    }
};




