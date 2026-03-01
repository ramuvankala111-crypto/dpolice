define([  
    "dojo/_base/declare",
    "dojo/_base/lang",    
    "dijit/_WidgetBase",
    "dojo/i18n!emap/Bookmarks/nls/jsapi", // localization   
    'esri/dijit/Bookmarks',
	'dojo/json',
	'dojo/cookie',	
   'xstyle/css!../Bookmarks/css/Bookmarks.css'
],
function (   
    declare,
    lang,   
    _WidgetBase,  
    i18n,
    Bookmarks, json, cookie
) {
    var Widget = declare("emap.Bookmarks", [_WidgetBase], {

        // template HTML
       
        theme: "HomeButton",
        map: null,
        visible: true,
        storageName : 'esrijsapi_mapmarks',
        useLocalStorage: null,
        bookmarks: null,
        nodeToAttach:null,
        // lifecycle: 1
        constructor: function (options, srcRefNode) {

            // mix in settings and defaults           
            options = options || {};         
            this.nodeToAttach=srcRefNode

            // store localized strings
            this._i18n = i18n;
             useLocalStorage =this.supports_local_storage();

        },
        // bind listener for button to action
        postCreate: function () {
            try {
                var currentWidget = this;
                this.inherited(arguments);
              
                this.bookmark = new esri.dijit.Bookmarks({
                    map: this.map,
                    bookmarks: [],
                    editable: true
                }, this.nodeToAttach);

                // Save new bookmarks in local storage, fall back to a cookie
                // If a cookie is used, it expires after a week
                this.connect(this.bookmarks, 'onEdit', 'setBookmarks');
                this.connect(this.bookmarks, 'onRemove', 'setBookmarks');


                // Look for stored bookmarks 
                var bmJSON;
            
                if (useLocalStorage) {
                    bmJSON = window.localStorage.getItem(this.storageName);
                } else {
                    bmJSON = dojo.cookie(this.storageName);
                }
                // Load bookmarks 

                if (bmJSON && bmJSON != 'null' && bmJSON.length > 4) {
                    console.log('cookie: ', bmJSON, bmJSON.length);
                    var bmarks = dojo.fromJson(bmJSON);
                    dojo.forEach(bmarks, function (b) {
                        bookmark.addBookmark(b);
                    });
                }
              
            }catch(e)
            {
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
        supports_local_storage:function () {
            try {
                return 'localStorage' in window && window['localStorage'] !== null;
            } catch (e) {
                            console.log(e);
            return false;
            }
        },
      
        // connections/subscriptions will be cleaned up during the destroy() lifecycle phase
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