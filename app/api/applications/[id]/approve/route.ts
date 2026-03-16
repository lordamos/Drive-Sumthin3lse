import { NextResponse } from "next/server";
import { applicationsTable, referencesTable } from "@/lib/db";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: applicationId } = await params;
    
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 800));

    // 1. Find the application in the 'applications' table
    const applicationIndex = applicationsTable.findIndex(app => app.id === applicationId);
    
    if (applicationIndex === -1) {
      return NextResponse.json({ success: false, message: "Application not found." }, { status: 404 });
    }

    const application = applicationsTable[applicationIndex];

    if (application.status === "APPROVED") {
      return NextResponse.json({ success: false, message: "Application is already approved." }, { status: 400 });
    }

    // 2. Find all references for this application in the 'references' table
    const applicationReferences = referencesTable.filter(ref => ref.applicationId === applicationId);
    
    // 3. Check the verification status
    const pendingReferences = applicationReferences.filter(ref => ref.verificationStatus === "PENDING");
    const verifiedReferencesCount = applicationReferences.filter(ref => ref.verificationStatus === "VERIFIED").length;

    // 4. Validate that no references are pending
    if (pendingReferences.length > 0) {
      return NextResponse.json({
        success: false,
        message: `Approval denied: All references must be verified. ${pendingReferences.length} reference(s) have a 'PENDING' status.`
      }, { status: 400 });
    }

    // 5. Validate that at least 3 references are provided and verified
    if (verifiedReferencesCount < 3) {
      return NextResponse.json({ 
        success: false, 
        message: `Approval denied: At least 3 verified references are required. This application only has ${verifiedReferencesCount} verified reference(s).` 
      }, { status: 400 });
    }

    // 6. Proceed to APPROVED status
    applicationsTable[applicationIndex] = {
      ...application,
      status: "APPROVED"
    };
    
    return NextResponse.json({ 
      success: true, 
      message: "Application successfully approved.",
    });
  } catch (error) {
    console.error("Error approving application:", error);
    return NextResponse.json({ success: false, message: "An unexpected error occurred." }, { status: 500 });
  }
}
