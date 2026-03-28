import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';

export async function POST(request: NextRequest) {
  try {
    const { secret, slug, type } = await request.json();

    // Check for secret to prevent unauthorized revalidation
    if (secret !== process.env.REVALIDATE_SECRET) {
      return NextResponse.json({ message: 'Invalid secret' }, { status: 401 });
    }

    // Revalidate homepage
    revalidatePath('/');

    // Revalidate specific article if slug is provided
    if (slug) {
      revalidatePath(`/article/${slug}`);
    }

    // Revalidate category if type is provided (assuming type might be category slug)
    if (type) {
      revalidatePath(`/category/${type}`);
    }

    return NextResponse.json({ 
      revalidated: true, 
      now: Date.now(),
      message: `Revalidated / and /article/${slug || ''}`
    });
  } catch (err) {
    return NextResponse.json({ message: 'Error revalidating' }, { status: 500 });
  }
}
