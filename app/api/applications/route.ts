import { NextResponse } from "next/server";
import { applicationsTable, referencesTable, AGREEMENT_TEMPLATE } from "@/lib/db";
import fs from "fs/promises";
import path from "path";

export async function GET() {
  // Return applications with their reference counts for the UI
  const applications = applicationsTable.map(app => {
    const appReferences = referencesTable.filter(ref => ref.applicationId === app.id);
    const verifiedCount = appReferences.filter(ref => ref.verificationStatus === "VERIFIED").length;
    const pendingCount = appReferences.filter(ref => ref.verificationStatus === "PENDING").length;

    return {
      ...app,
      verifiedReferences: verifiedCount,
      pendingReferences: pendingCount,
      references: appReferences
    };
  });

  return NextResponse.json({ applications });
}

export async function POST(request: Request) {
  try {
    const data = await request.json();
    
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 1000));

    const applicantName = `${data.firstName} ${data.lastName}`;
    const id = `app_${Date.now()}`;

    // Securely store the driver's license image
    let licenseImagePath = "";
    if (data.licenseImage) {
      try {
        // Extract base64 data and extension
        const matches = data.licenseImage.match(/^data:image\/([a-zA-Z0-9]+);base64,(.+)$/);
        if (matches && matches.length === 3) {
          const ext = matches[1];
          const base64Data = matches[2];
          const buffer = Buffer.from(base64Data, 'base64');
          
          // Ensure uploads directory exists
          const uploadsDir = path.join(process.cwd(), 'public', 'uploads');
          await fs.mkdir(uploadsDir, { recursive: true });
          
          // Generate a secure, randomized filename
          const filename = `${id}_license_${Math.random().toString(36).substring(2, 15)}.${ext}`;
          licenseImagePath = `/uploads/${filename}`;
          
          await fs.writeFile(path.join(uploadsDir, filename), buffer);
        }
      } catch (imgError) {
        console.error("Error saving license image:", imgError);
        // Continue application process even if image save fails, or we could fail it
      }
    }

    // Mock vehicle data for the agreement
    const vehicle_vin = "1HGCM82633A004XXX";
    const vehicle_make_model = "Honda Accord";
    const vehicle_year = "2020";
    const sale_price = "15,000";
    const payment_amount = "400";
    const payment_frequency = "Monthly";
    const start_date = new Date().toLocaleDateString();

    const agreementText = AGREEMENT_TEMPLATE
      .replace(/{{customer_name}}/g, applicantName)
      .replace(/{{vehicle_vin}}/g, vehicle_vin)
      .replace(/{{vehicle_make_model}}/g, vehicle_make_model)
      .replace(/{{vehicle_year}}/g, vehicle_year)
      .replace(/{{sale_price}}/g, sale_price)
      .replace(/{{payment_amount}}/g, payment_amount)
      .replace(/{{payment_frequency}}/g, payment_frequency)
      .replace(/{{start_date}}/g, start_date);

    applicationsTable.push({
      id,
      applicantName,
      status: "PENDING",
      agreementText,
      licenseImagePath
    });

    referencesTable.push({ id: `ref_${Date.now()}_1`, applicationId: id, name: data.ref1Name, verificationStatus: "PENDING" });
    referencesTable.push({ id: `ref_${Date.now()}_2`, applicationId: id, name: data.ref2Name, verificationStatus: "PENDING" });
    referencesTable.push({ id: `ref_${Date.now()}_3`, applicationId: id, name: data.ref3Name, verificationStatus: "PENDING" });

    return NextResponse.json({ success: true, id, agreementText });
  } catch (error) {
    console.error("Error creating application:", error);
    return NextResponse.json({ success: false, error: "Failed to create application" }, { status: 500 });
  }
}
