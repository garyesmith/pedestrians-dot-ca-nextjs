import { NextRequest, NextResponse } from 'next/server';
import { type SupabaseClient } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/server';
import sharp from 'sharp';

interface RequestBody {
  url?: string;
  id?: string | number;
}

interface ErrorResponse {
  error: string;
}

interface SuccessResponse {
  success: boolean;
  publicUrl: string;
  dbData: any[];
}

export async function POST(
  request: NextRequest
): Promise<NextResponse<SuccessResponse | ErrorResponse>> {
  try {
    const body: RequestBody = await request.json();
    const { url: imageUrl, id: collisionId } = body;

    if (!imageUrl || !collisionId) {
      return NextResponse.json(
        { error: 'Missing required fields: url or id' },
        { status: 400 }
      );
    }

    const supabase = await createClient();

    // download the original image
    const response: Response = await fetch(imageUrl);
    if (!response.ok) {
      throw new Error('Failed to fetch original image from the provided URL');
    }
    
    const arrayBuffer: ArrayBuffer = await response.arrayBuffer();
    const buffer: Buffer = Buffer.from(arrayBuffer);
    
    const contentType: string = response.headers.get('Content-Type') || 'image/jpeg';
    const ext: string = contentType.split('/')[1] || 'jpeg';

    let collisionIdStr = collisionId.toString();
    const fileName = collisionIdStr.split("-")[0]+collisionIdStr.split("-")[1]+`-250x250.${ext}`;

    // resize and crop the image
    const outputBuffer: Buffer = await sharp(buffer)
      .resize(250, 250, {
        fit: 'cover',
        position: 'center',
      })
      .toBuffer();

    // upload the buffer to supabase storage using the user's authenticated context
    const { data: storageData, error: storageError } = await supabase.storage
      .from('collision-images')
      .upload(fileName, outputBuffer, {
        contentType: contentType,
        upsert: true,
      });

    if (storageError) {
      console.error('STORAGE ERROR:', storageError);
      throw storageError;
    }

    // retrieve the publicly accessible URL on the supabase storage
    const { data: { publicUrl } } = supabase.storage
      .from('collision-images')
      .getPublicUrl(fileName);

    // update the 'collisions' table to associate the image URL with the correct record
    const { data: dbData, error: dbError } = await supabase
      .from('collisions')
      .update({ image_url: publicUrl })
      .eq('id', collisionId)
      .select();

    if (dbError) {
      console.error('DATABASE ERROR:', dbError);
      throw dbError;
    }

    return NextResponse.json({
      success: true,
      publicUrl,
      dbData: dbData || [],
    });

  } catch (error: any) {
    console.log(error.message);
    return NextResponse.json(
      { error: error.message || 'Failed to process request' },
      { status: 500 }
    );
  }
}
