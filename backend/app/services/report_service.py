from pathlib import Path
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas
from reportlab.lib.units import mm
import qrcode

class ReportService:
    def generate(self, report_id: str, instrument: dict, base_dir: str='../reports') -> str:
        target=Path(base_dir).resolve(); target.mkdir(parents=True,exist_ok=True)
        pdf=target/f'{report_id}.pdf'
        c=canvas.Canvas(str(pdf),pagesize=A4); w,h=A4
        c.setTitle(f'WeighSure Demonstration Report {report_id}')
        c.setFont('Helvetica-Bold',18); c.drawString(20*mm,h-25*mm,'WeighSure')
        c.setFont('Helvetica-Bold',12); c.drawString(20*mm,h-34*mm,'SAMPLE / NOT FOR LEGAL USE')
        c.setFont('Helvetica',10); c.drawString(20*mm,h-45*mm,f'Report ID: {report_id}')
        c.drawString(20*mm,h-52*mm,f'Manufacturer / Model: {instrument.get("manufacturer","Demo") } / {instrument.get("model","Demo")}')
        c.drawString(20*mm,h-59*mm,f'Serial number: {instrument.get("serial_number","DEMO")}')
        c.drawString(20*mm,h-66*mm,f'Accuracy class: {instrument.get("accuracy_class","Not stated")}')
        c.drawString(20*mm,h-73*mm,'OIML status: UNVERIFIED — demonstration calculations only')
        c.setStrokeColorRGB(.7,.75,.78); c.line(20*mm,h-82*mm,w-20*mm,h-82*mm)
        c.setFont('Helvetica-Bold',11); c.drawString(20*mm,h-92*mm,'Test observations')
        c.setFont('Helvetica',9); c.drawString(20*mm,h-101*mm,'No certified observations or OIML limits are represented in this sample.')
        qr=qrcode.make(report_id); qr_path=target/f'{report_id}-qr.png'; qr.save(qr_path)
        c.drawImage(str(qr_path),w-55*mm,20*mm,width=35*mm,height=35*mm)
        c.setFont('Helvetica',8); c.drawString(20*mm,22*mm,'Reviewer: ____________________    Approver: ____________________')
        c.setFont('Helvetica-Bold',10); c.setFillColorRGB(.7,.1,.1); c.drawRightString(w-20*mm,12*mm,'DEMO REPORT — NOT A LEGAL METROLOGY CERTIFICATE')
        c.save(); qr_path.unlink(missing_ok=True)
        return str(pdf)
