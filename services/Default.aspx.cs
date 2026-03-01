using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;
using System.Web.UI;
using System.Web.UI.WebControls;

public partial class services_Default : System.Web.UI.Page
{
    protected void Page_Load(object sender, EventArgs e)
    {
        string strdata = "layername,layerid,fieldName,fieldValue\r\nCities,0,CITY_NAME,\"Grand Forks\"\r\nCities,0,CITY_NAME,Inkster\r\nCities,0,CITY_NAME,Jackson\r\nCities,0,CITY_NAME,\"Windsor Locks\"\r\nCities,0,CITY_NAME,Brecksville\r\nCities,0,CITY_NAME,Peekskill\r\nCities,0,CITY_NAME,Hicksville\r\nCities,0,CITY_NAME,Kirksville\r\nCities,0,CITY_NAME,Jacksonville\r\nCities,0,CITY_NAME,Brookside\r\nCities,0,CITY_NAME,Sparks\r\nCities,0,CITY_NAME,Clarksburg\r\nCities,0,CITY_NAME,\"Fair Oaks\"\r\nCities,0,CITY_NAME,Clarksville\r\nCities,0,CITY_NAME,Fredericksburg\r\nCities,0,CITY_NAME,Larkspur\r\nCities,0,CITY_NAME,\"North Fair Oaks\"\r\nCities,0,CITY_NAME,Blacksburg\r\nCities,0,CITY_NAME,Clarksville\r\nCities,0,CITY_NAME,Jackson\r\nCities,0,CITY_NAME,Jacksonville\r\nCities,0,CITY_NAME,Jacksonville\r\nCities,0,CITY_NAME,Clarksdale\r\nCities,0,CITY_NAME,\"Thousand Oaks\"\r\nCities,0,CITY_NAME,\"Seven Oaks\"\r\nCities,0,CITY_NAME,Jacksonville\r\nCities,0,CITY_NAME,Saks\r\nCities,0,CITY_NAME,Vicksburg\r\nCities,0,CITY_NAME,Jackson\r\nCities,0,CITY_NAME,Jacksonville\r\nCities,0,CITY_NAME,Jacksonville\r\nCities,0,CITY_NAME,\"Jacksonville Beach\"\r\nCities,0,CITY_NAME,\"Lake Jackson\"\r\nCities,0,CITY_NAME,Hammocks\r\nCities,0,CITY_NAME,\"Schofield Barracks\"\r\nCities,0,CITY_NAME,Fairbanks\r\nStates,2,STATE_ABBR,KS";
        eMapServices obj = new eMapServices();
        bool b = obj.sendMailToRecp("tondapushanmukha@gmail.com", "g", "df", "http://cdn-sg1.pgimgs.com/images/pg/close-button.png",strdata);
    }
    protected void Button1_Click(object sender, EventArgs e)
    {
        string strdata = "layername,layerid,fieldName,fieldValue\r\nCities,0,CITY_NAME,\"Grand Forks\"\r\nCities,0,CITY_NAME,Inkster\r\nCities,0,CITY_NAME,Jackson\r\nCities,0,CITY_NAME,\"Windsor Locks\"\r\nCities,0,CITY_NAME,Brecksville\r\nCities,0,CITY_NAME,Peekskill\r\nCities,0,CITY_NAME,Hicksville\r\nCities,0,CITY_NAME,Kirksville\r\nCities,0,CITY_NAME,Jacksonville\r\nCities,0,CITY_NAME,Brookside\r\nCities,0,CITY_NAME,Sparks\r\nCities,0,CITY_NAME,Clarksburg\r\nCities,0,CITY_NAME,\"Fair Oaks\"\r\nCities,0,CITY_NAME,Clarksville\r\nCities,0,CITY_NAME,Fredericksburg\r\nCities,0,CITY_NAME,Larkspur\r\nCities,0,CITY_NAME,\"North Fair Oaks\"\r\nCities,0,CITY_NAME,Blacksburg\r\nCities,0,CITY_NAME,Clarksville\r\nCities,0,CITY_NAME,Jackson\r\nCities,0,CITY_NAME,Jacksonville\r\nCities,0,CITY_NAME,Jacksonville\r\nCities,0,CITY_NAME,Clarksdale\r\nCities,0,CITY_NAME,\"Thousand Oaks\"\r\nCities,0,CITY_NAME,\"Seven Oaks\"\r\nCities,0,CITY_NAME,Jacksonville\r\nCities,0,CITY_NAME,Saks\r\nCities,0,CITY_NAME,Vicksburg\r\nCities,0,CITY_NAME,Jackson\r\nCities,0,CITY_NAME,Jacksonville\r\nCities,0,CITY_NAME,Jacksonville\r\nCities,0,CITY_NAME,\"Jacksonville Beach\"\r\nCities,0,CITY_NAME,\"Lake Jackson\"\r\nCities,0,CITY_NAME,Hammocks\r\nCities,0,CITY_NAME,\"Schofield Barracks\"\r\nCities,0,CITY_NAME,Fairbanks\r\nStates,2,STATE_ABBR,KS";
        eMapServices obj = new eMapServices();
        obj.writeDataToCSV("test.csv", strdata);
    }
}