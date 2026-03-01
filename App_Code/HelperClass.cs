using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;
using System.Net.Mail;
using System.Net;
using System.IO;
using System.Text;


/// <summary>
/// Summary description for SendMails
/// </summary>
public class HelperClass
{
    public HelperClass()
	{
		//
		// TODO: Add constructor logic here
		//
	}
    public bool sendReserveStatusMail(string strToAddress, string strSubject,string strBody)
    {
        try
        {
            var smtp = new SmtpClient();



            var credential = (System.Net.NetworkCredential)smtp.Credentials;
            string strHost = smtp.Host;
            int port = smtp.Port;
            string strUserName = credential.UserName;
            string strFromPass = credential.Password;
            using (MailMessage mm = new MailMessage(strUserName, strToAddress))
            {
                mm.Subject = strSubject + "  " + DateTime.Now.ToString();
                string body = strBody;
               

                mm.Body = body;
                mm.IsBodyHtml = true;

                smtp.Host = strHost;
                smtp.EnableSsl = true;
                smtp.DeliveryMethod = SmtpDeliveryMethod.Network;
               // NetworkCredential NetworkCred = new NetworkCredential(strUserName, strFromPass);
                smtp.UseDefaultCredentials = true;
                //smtp.Credentials = NetworkCred;
                smtp.Port = port;
                smtp.Send(mm);

                return true;
            }
        }
        catch (Exception ex)
        {
            throw ex;
        }
        
    }
    public bool sendMailToRecep(string strToAddress, string strSubject,string strBody,string strUrl,string strData)
    {
        string strImagepath = "";
        string strTextFileName = "";
        try
        {
            var smtp = new SmtpClient();
           
            string strFileName = strUrl.Substring(strUrl.LastIndexOf("/") + 1);

            strImagepath = HttpContext.Current.ApplicationInstance.Server.MapPath("~/App_Data") + "/" + strFileName;
            strTextFileName = HttpContext.Current.ApplicationInstance.Server.MapPath("~/App_Data") + "/MapSettings"+DateTime.Now.Millisecond+".txt";
            //if(strData!=null)
            //{
            //    File.WriteAllText(strTextFileName, strData);
            //}
            
            WebClient webClient = new WebClient();
            //webClient.DownloadFile(strUrl, strImagepath);
            var msMapImageStream = new WebClient().OpenRead(strUrl);

            byte[] data = System.Text.ASCIIEncoding.Default.GetBytes(strData);
            MemoryStream msMapSettings = new MemoryStream(data);
            

 

            var credential = (System.Net.NetworkCredential)smtp.Credentials;
            string strHost = smtp.Host;
            int port = smtp.Port;
            string strUserName = credential.UserName;
            string strFromPass = credential.Password;
            using (MailMessage mm = new MailMessage(strUserName, strToAddress))
            {
                mm.Subject = strSubject + "  " + DateTime.Now.ToString();
                string body =strBody;

                body = body + "<br/><br/><b>Note: </b>" + "You can view this map in ADFCA GIS portal on http://adfca.ae by loading the attached map setting file.";

                mm.Body = body;
                mm.IsBodyHtml = true;





                //Attachment attachFile = new Attachment(strImagepath);
                Attachment attachFile = new Attachment(msMapImageStream,"map.png");
                
                mm.Attachments.Add(attachFile);

                //Attachment attachtextfile = new Attachment(strTextFileName);
                Attachment attachtextfile = new Attachment(msMapSettings, "mapSettings.txt", "text/txt");
                mm.Attachments.Add(attachtextfile);

               
                smtp.Host = strHost;
                 smtp.EnableSsl = true;
                NetworkCredential NetworkCred = new NetworkCredential(strUserName, strFromPass);
                smtp.DeliveryMethod = SmtpDeliveryMethod.Network;
               // smtp.UseDefaultCredentials = true;
                smtp.Credentials = NetworkCred;
                smtp.Port = port;
                smtp.Send(mm);

                return true;
            }
        }
        catch (Exception ex)
        {
            throw ex;
        }
        finally
        {
            //File.Delete(strImagepath);
            //File.Delete(strTextFileName);
        }

        //return false;

    }

    public string writeDataToCSV(string strFileName,string strData)
    {
        string strfilePath = "";
        try
        {
            
           

            //strfilePath = @"C:\shanmu" + "/" + strFileName;
                strfilePath = HttpContext.Current.Server.MapPath("~/TempUserFiles/") + strFileName;
                //StreamWriter sw = new StreamWriter(strfilePath, false, Encoding.GetEncoding(720));
                StreamWriter sw = new StreamWriter(strfilePath, false, Encoding.UTF8);
            
            string  str = strData.Normalize(NormalizationForm.FormKD);
                sw.Write(str);
                sw.Flush();
                sw.Close();

            //if (!File.Exists(strfilePath))
            //{
            //    File.Create(strfilePath).Close();
            //}
            //File.AppendAllText(strfilePath, strData);
        }
        catch(Exception ex)
        {
            throw ex;
        }
        return strfilePath;
    }
}