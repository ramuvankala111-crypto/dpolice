<%@ Page Language="C#" AutoEventWireup="true" CodeFile="Default.aspx.cs" Inherits="services_Default" %>

<!DOCTYPE html>

<html xmlns="http://www.w3.org/1999/xhtml">
<head runat="server">
    <title></title>
</head>
<body>
    <form id="form1" runat="server">
        <div>

            <asp:Button ID="Button1" runat="server" OnClick="Button1_Click" Text="Button" />

            <table style='width: 100%; border: 1' id='tblReserveInfo'>
                <tr>
                    <th class='tdStyle'>INVENTORY</th>
                    <th class='tdStyle'>MAX. STORAGE</th>
                    <th class='tdStyle'>CURRENT STORAGE</th>
                   
                </tr>
                <tr>
                    <td class='tdStyle'>
                        <input type='text' name='inventory' value='Wheat'/></td>
                    <td class='tdStyle'>
                        <input type='text' disabled name='maxStorage' value='10000' /></td>
                    <td class='tdStyle'>
                        <input type='text' maxlength='10' name='currentStorage' value='8500' /></td>
                </tr>
                <tr>
                    <td class='tdStyle'>
                        <input type='text' name='inventory' value='Rice'></input></td>
                    <td class='tdStyle'>
                        <input type='text' disabled name='maxStorage' value='10000'></input></td>
                    <td class='tdStyle'>
                        <input type='text' maxlength='10' name='currentStorage' value='9000'></input></td>
                </tr>
                <tr>
                    <td class='tdStyle'>
                        <input type='text' name='inventory' value='Cooking oil'></input></td>
                    <td class='tdStyle'>
                        <input type='text' disabled name='maxStorage' value='25000'></input></td>
                    <td class='tdStyle'>
                        <input type='text' maxlength='10' name='currentStorage' value='22000'></input></td>
                </tr>
                <tr>
                    <td class='tdStyle'>
                        <input type='text' name='inventory' value='Sugar'></input></td>
                    <td class='tdStyle'>
                        <input type='text' disabled name='maxStorage' value='10000'></input></td>
                    <td class='tdStyle'>
                        <input type='text' maxlength='10' name='currentStorage' value='8500'></input></td>
                </tr>
                <tr>
                    <td class='tdStyle'>
                        <input type='text' name='inventory' value='Cattle feed'></input></td>
                    <td class='tdStyle'>
                        <input type='text' disabled name='maxStorage' value='18000'></input></td>
                    <td class='tdStyle'>
                        <input type='text' maxlength='10' name='currentStorage' value='17500'></input></td>
                </tr>
                <tr>
                    <td class='tdStyle'>
                        <input type='text' name='inventory' value='Chicken feed'></input></td>
                    <td class='tdStyle'>
                        <input type='text' disabled name='maxStorage' value='7000'></input></td>
                    <td class='tdStyle'>
                        <input type='text' maxlength='10' name='currentStorage' value='6500'></input></td>
                </tr>
                <tr>
                    <td class='tdStyle'>
                        <input type='text' name='inventory' value='Dates'></input></td>
                    <td class='tdStyle'>
                        <input type='text' disabled name='maxStorage' value='25000'></input></td>
                    <td class='tdStyle'>
                        <input type='text' maxlength='10' name='currentStorage' value='22000'></input></td>
                </tr>
                <tr>
                    <td colspan='3'>
                        <button class='btn btn-success updatereserve'>Save</button>&nbsp;
                        <button class='btn btn-warning cancelbutton'>Cancel</button></td>
                </tr>
            </table>

        </div>
    </form>
</body>
</html>
