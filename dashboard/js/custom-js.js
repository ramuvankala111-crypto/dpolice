
//Layers widget toggle button
$( ".layers-btn > a" ).click(function() {
  $( this ).toggleClass( "active" );
	$(".layers-cont").toggleClass('show hide')
});

//Boostrap Toll tip
$(document).ready(function(){
$("[data-toggle='tooltip'], .nav-tabs li a").tooltip({ trigger: "hover" });
});

//Right Side Nav active state deactive state
$(".top-map-tools ul > li.stick").click(function() {
	  $(this).toggleClass('active').siblings().removeClass('active');	
});

//Indetifier button 

$(".identifier-btn").click(function() {
	  $(this).toggleClass('active');	
});
//Top bar toggle search button
$( ".search-toggle" ).click(function() {
  $( ".top-left-bar .top-input" ).toggle().addClass('animated fadeIn');
});

//Footer tab btn clicks to scale bar potion
$( ".footer-toggle-btn" ).click(function() {
  //f ($(this).attr('aria-expanded') === true) {
    $('.scalebar_bottom-left').toggleClass('position-change');
  //}
});


//Visible Layers
$(document).ready(function(e){
    $('.visible-layers .dropdown-menu').find('a').click(function(e) {
		e.preventDefault();
		var param = $(this).attr("href").replace("#","");
		var concept = $(this).text();
		$('.visible-layers span#search_concept').text(concept);
		$('.input-group #search_param').val(param);
	});
});

//Search dropdown select
$(function(){    
    $(".search-container .input-group-btn .dropdown-menu li a").click(function(){
        var selText = $(this).html();    
        //working version - for single button //
       //$('.btn:first-child').html(selText+'<span class="caret"></span>');         
       //working version - for multiple buttons //
       $(this).parents('.search-container .input-group-btn').find('.select-btn').html(selText);
   });
});


 
//Dock tabs
$(document).ready(function(){	
$("#lobipanel").draggable({handle: '.header'});

//Left dock Wrapper
   $("#menu-toggle, #2tab, #3tab,  #4tab, #5tab,  #6tab,  #7tab ").click(function(e) {
       e.preventDefault();
    $("#wrapper").toggleClass("toggled");
if($("#wrapper").hasClass("toggled")){
	$("#lobipanel").detach().prependTo("#sidebar-wrapper");
}
else
{
	$("#lobipanel").detach().appendTo(".tabs-left")
	 $("#lobipanel .left-dyn-tab-content").removeClass("dragble");                 
				$("#lobipanel").removeClass("drag-active").removeAttr("style");
				//$("#lobipanel").draggable("option","disabled", true);
}
   });
   

   
//Advanced Search Tab
    $('.multiselect-ui').multiselect({
        includeSelectAllOption: true,
		  numberDisplayed: 0,
		  nonSelectedText :'Select Cars',
		   includeSelectAllOption: true,
           enableFiltering:true,
		
    });
	
/*------------------------------------
Custom View Price Range Slider
------------------------------------*/
$(document).ready(function(){
 $( ".price-range" ).slider({
            range: true,
            min: 8500,
            max: 2500000,
            values: [ 8500, 2500000 ],
            slide: function( event, ui ) {  
			$( "#amount" ).val( "$" + ui.values[ 0 ] );
            $( "#amount1" ).val( "$" + ui.values[ 1 ]);
            
            }
 });
$( "#amount" ).val( "$" + $( ".price-range" ).slider( "values", 0 ) );
$( "#amount1" ).val( "$" +  $( ".price-range" ).slider( "values", 1 ) );

});



	var prvclass="";
     $(".range-dropdown .dropdown-menu > li > a").click(function(e){
		 if(prvclass!=null)
		 {	
	   $(".price-range-btn, .range-slider .ui-slider, .range-slider .ui-slider-handle").removeClass(prvclass);
	   $(".price-range-btn, .range-slider .ui-slider, .range-slider .ui-slider-handle").addClass(e.target.className);
	   prvclass=e.target.className;
	    }
	  
	  });


/*------------------------------------
Left Nav tabs active and close
------------------------------------*/
    $("div.left-tab-menu>div.list-group>a").click(function(e) {
        e.preventDefault();
		var checkclass = $(this).hasClass("active");
		if(checkclass)
		{
			 $("#wrapper").removeClass("toggled");
		$("#lobipanel").detach().appendTo(".tabs-left");
		 $(this).removeClass("active");
       
        var index = $(this).index();
        $("div.left-dyn-tab>div.left-dyn-tab-content").removeClass("active");
                 $(this).prev().css("border-radius","0px");
			     $(this).next().css("border-radius","0px");
		}
		else
		{
		$(".list-group-item").css("border-radius","0px 0px 0px 0px");
		//$("#lobipanel").removeClass("panel-unpin", "ui-draggable", "ui-resizable");
        $(this).siblings('a.active').removeClass("active");
        $(this).addClass("active");
		
        var index = $(this).index();
        $("div.left-dyn-tab>div.left-dyn-tab-content").removeClass("active");
        $("div.left-dyn-tab>div.left-dyn-tab-content").eq(index).addClass("active");
		$(this).prev().css("border-radius","0px 0px 5px 0px");
		$(this).next().css("border-radius","0px 5px 0px 0px");
	    }
			
		
       
    });


/*------------------------------------
Dock panel close button
------------------------------------*/
        $(".tab-close").click(function() {
        $(".left-dyn-tab>div.left-dyn-tab-content, .list-group-item").removeClass("active");
		$(".list-group-item").css("border-radius","0px 0px 0px 0px");
		$("#wrapper").removeClass("toggled");
		$("#lobipanel").detach().appendTo(".tabs-left");
		$("#lobipanel").removeClass("drag-active").removeAttr("style");
		//$("#lobipanel").draggable("option","disabled", true);
		
		
	
	});

/*------------------------------------
Custom View - ON / OFF button (To switch ON any one)
------------------------------------*/
$('.cstm-vw-btns').on('change',function(){
 var th = $(this), name = th.prop('name'); 
 if(th.is(':checked')){
     $(':checkbox[name="'  + name + '"]').not($(this)).prop('checked',false);   
  }
});
    

/*------------------------------------
Custom View - Sales Info -Availability
--------------------------------------*/
$("#myonoffswitch1, .swi1-in").attr('checked', true)
$("#myonoffswitch1").change(function () {
    $(".swi1-in").prop('checked', $(this).prop("checked"));
});

// Custom View - Construction Status

$("#myonoffswitch3").change(function () {
    $(".swi3-in").prop('checked', $(this).prop("checked"));
});
// Custom View - Develpment Status
$("#myonoffswitch4").change(function () {
    $(".swi4-in").prop('checked', $(this).prop("checked"));
});



/*----------------------
Master Plan ON / OFF Buttons
   -----------------------*/
$('.mp-checkbox').on('change',function(){
 var th = $(this), name = th.prop('name'); 
 if(th.is(':checked')){
     $(':checkbox[name="'  + name + '"]').not($(this)).prop('checked',false);   
  }
});
     /* if(th.is(':checked'))
  {
	  $(".tab5 .panel-collapse").removeClass('in')
	    $(this).closest(".panel-heading").next().addClass('in');
  }
  else
  {
	  $(this).closest(".panel-heading").next().removeClass('in');
  }*/




/*----------------------
Left Menu Toggle Button
-----------------------*/

 //$(".left-menu-toggle").hide();
	//$(".dock-btn, .left-menu-toggle").click(function(){
	 //$(".left-menu-toggle").show();
	 //$(".left-tab-menu, .left-dyn-tab").toggleClass("minimize");
		//});
		
});



	


