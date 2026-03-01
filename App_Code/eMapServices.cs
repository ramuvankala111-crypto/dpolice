using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;
using System.Web.Services;
using System.Diagnostics;

/// <summary>
/// Summary description for eMapServices
/// </summary>
[WebService(Namespace = "http://tempuri.org/")]
[WebServiceBinding(ConformsTo = WsiProfiles.BasicProfile1_1)]
// To allow this Web Service to be called from script, using ASP.NET AJAX, uncomment the following line. 
 [System.Web.Script.Services.ScriptService]
public class eMapServices : System.Web.Services.WebService {

    public eMapServices () {

        //Uncomment the following line if using designed components 
        //InitializeComponent(); 
    }

    //[WebMethod]
    //public string HelloWorld() {
    //    return "Hello World";
    //}
    [WebMethod]
    public bool sendReserveStatusMail(string strToAddress, string strSubject,string strBody)
    {
        bool blnStatus;
        try
        {
            HelperClass obj = new HelperClass();
            blnStatus = obj.sendReserveStatusMail(strToAddress, strSubject, strBody);

        }
        catch (Exception ex)
        {
            throw ex;
        }
        return blnStatus;
    }

    [WebMethod]
  
    public bool sendMailToRecp(string strToAddress, string strSubject,string strBody,string strUrl,string strData)
    {
        bool blnStatus;
        try
        {
            HelperClass obj = new HelperClass();
             blnStatus = obj.sendMailToRecep(strToAddress, strSubject, strBody,strUrl,strData);

        }
        catch (Exception ex)
        {
            throw ex;
        }
        return blnStatus;
    }
    [WebMethod]
    public string writeDataToCSV(string strFileName,string strData)
    {
        string strFilPath = "";
        try
        {
            HelperClass obj = new HelperClass();
            strFilPath=obj.writeDataToCSV(strFileName, strData);

        }
        catch (Exception ex)
        {
            //throw ex;

            string errorMessage = "Error Occurred:" + Server.GetLastError() +"," + ex.Message;
            Server.ClearError();


            if (!(EventLog.SourceExists("myWebApp", ".")))
                EventLog.CreateEventSource("myWebApp", "System", ".");


            EventLogPermission eventLogPerm = new EventLogPermission(EventLogPermissionAccess.Administer, ".");
            eventLogPerm.PermitOnly();


            EventLog evLog = new EventLog();
            evLog.Source = "myWebApp";
            evLog.WriteEntry(errorMessage, EventLogEntryType.Error);
            evLog.Close();
        }
        return strFilPath;
    }
    
}
