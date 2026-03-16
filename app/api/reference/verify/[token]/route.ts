import { NextResponse } from "next/server";
import { referencesTable } from "@/lib/db";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ token: string }> }
) {
  return handleVerification(await params);
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ token: string }> }
) {
  return handleVerification(await params);
}

async function handleVerification({ token }: { token: string }) {
  try {
    const referenceIndex = referencesTable.findIndex(ref => ref.id === token);
    
    if (referenceIndex === -1) {
      return NextResponse.json(
        { success: false, message: "Invalid or expired verification token." },
        { status: 404 }
      );
    }

    const reference = referencesTable[referenceIndex];

    if (reference.verificationStatus === "VERIFIED") {
      return NextResponse.json({ 
        success: true, 
        message: "Reference has already been verified." 
      });
    }

    // Update the verification status to VERIFIED
    referencesTable[referenceIndex] = {
      ...reference,
      verificationStatus: "VERIFIED"
    };

    return NextResponse.json({ 
      success: true, 
      message: `Reference for ${reference.name} has been successfully verified.` 
    });
  } catch (error) {
    console.error("Error verifying reference:", error);
    return NextResponse.json(
      { success: false, message: "An unexpected error occurred." },
      { status: 500 }
    );
  }
}
