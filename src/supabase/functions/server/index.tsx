import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import { createClient } from "npm:@supabase/supabase-js@2.39.3";
import * as kv from "./kv_store.tsx";

const app = new Hono();

// Create Supabase client
const supabase = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
);

// Initialize storage bucket on startup
const BUCKET_NAME = 'make-8f021d59-portfolio-images';
(async () => {
  const { data: buckets } = await supabase.storage.listBuckets();
  const bucketExists = buckets?.some(bucket => bucket.name === BUCKET_NAME);
  if (!bucketExists) {
    await supabase.storage.createBucket(BUCKET_NAME, { public: false });
    console.log('Created storage bucket:', BUCKET_NAME);
  }
})();

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Health check endpoint
app.get("/make-server-8f021d59/health", (c) => {
  return c.json({ status: "ok" });
});

// Auth: Sign up new admin user
app.post("/make-server-8f021d59/auth/signup", async (c) => {
  try {
    const { email, password, name } = await c.req.json();
    
    if (!email || !password || !name) {
      return c.json({ error: 'Email, password, and name are required' }, 400);
    }

    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      user_metadata: { name },
      // Automatically confirm the user's email since an email server hasn't been configured.
      email_confirm: true,
    });

    if (error) {
      console.error('Error creating user during signup:', error);
      return c.json({ error: error.message }, 400);
    }

    return c.json({ user: data.user });
  } catch (error) {
    console.error('Error in signup endpoint:', error);
    return c.json({ error: 'Internal server error during signup' }, 500);
  }
});

// Projects: Get all projects
app.get("/make-server-8f021d59/projects", async (c) => {
  try {
    const projects = await kv.getByPrefix('project:');
    return c.json({ projects });
  } catch (error) {
    console.error('Error fetching projects:', error);
    return c.json({ error: 'Failed to fetch projects' }, 500);
  }
});

// Projects: Get single project
app.get("/make-server-8f021d59/projects/:id", async (c) => {
  try {
    const id = c.req.param('id');
    const project = await kv.get(`project:${id}`);
    
    if (!project) {
      return c.json({ error: 'Project not found' }, 404);
    }
    
    return c.json({ project });
  } catch (error) {
    console.error('Error fetching project:', error);
    return c.json({ error: 'Failed to fetch project' }, 500);
  }
});

// Projects: Create new project (requires auth)
app.post("/make-server-8f021d59/projects", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    
    if (!accessToken || !accessToken.startsWith('session_')) {
      return c.json({ error: 'Unauthorized - please log in' }, 401);
    }

    const projectData = await c.req.json();
    const projectId = crypto.randomUUID();
    const timestamp = new Date().toISOString();
    
    const project = {
      id: projectId,
      ...projectData,
      createdAt: timestamp,
      updatedAt: timestamp,
    };

    await kv.set(`project:${projectId}`, project);
    
    return c.json({ project });
  } catch (error) {
    console.error('Error creating project:', error);
    return c.json({ error: 'Failed to create project' }, 500);
  }
});

// Projects: Update project (requires auth)
app.put("/make-server-8f021d59/projects/:id", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    
    if (!accessToken || !accessToken.startsWith('session_')) {
      return c.json({ error: 'Unauthorized - please log in' }, 401);
    }

    const id = c.req.param('id');
    const existingProject = await kv.get(`project:${id}`);
    
    if (!existingProject) {
      return c.json({ error: 'Project not found' }, 404);
    }

    const updates = await c.req.json();
    const project = {
      ...existingProject,
      ...updates,
      id, // Ensure ID doesn't change
      updatedAt: new Date().toISOString(),
    };

    await kv.set(`project:${id}`, project);
    
    return c.json({ project });
  } catch (error) {
    console.error('Error updating project:', error);
    return c.json({ error: 'Failed to update project' }, 500);
  }
});

// Projects: Delete project (requires auth)
app.delete("/make-server-8f021d59/projects/:id", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    
    if (!accessToken || !accessToken.startsWith('session_')) {
      return c.json({ error: 'Unauthorized - please log in' }, 401);
    }

    const id = c.req.param('id');
    const project = await kv.get(`project:${id}`);
    
    if (!project) {
      return c.json({ error: 'Project not found' }, 404);
    }

    await kv.del(`project:${id}`);
    
    return c.json({ success: true });
  } catch (error) {
    console.error('Error deleting project:', error);
    return c.json({ error: 'Failed to delete project' }, 500);
  }
});

// Upload image to Supabase Storage (requires auth)
app.post("/make-server-8f021d59/upload-image", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    
    if (!accessToken || !accessToken.startsWith('session_')) {
      return c.json({ error: 'Unauthorized - please log in' }, 401);
    }

    const formData = await c.req.formData();
    const file = formData.get('file');
    
    if (!file || typeof file === 'string') {
      return c.json({ error: 'No file provided' }, 400);
    }

    const fileExt = file.name.split('.').pop();
    const fileName = `${crypto.randomUUID()}.${fileExt}`;
    const filePath = `uploads/${fileName}`;

    const arrayBuffer = await file.arrayBuffer();
    const buffer = new Uint8Array(arrayBuffer);

    const { data, error } = await supabase.storage
      .from(BUCKET_NAME)
      .upload(filePath, buffer, {
        contentType: file.type,
        upsert: false,
      });

    if (error) {
      console.error('Error uploading file to storage:', error);
      return c.json({ error: error.message }, 500);
    }

    // Get signed URL for the uploaded file
    const { data: signedUrlData } = await supabase.storage
      .from(BUCKET_NAME)
      .createSignedUrl(filePath, 60 * 60 * 24 * 365); // 1 year expiry

    return c.json({ 
      url: signedUrlData?.signedUrl,
      path: filePath,
    });
  } catch (error) {
    console.error('Error in upload-image endpoint:', error);
    return c.json({ error: 'Failed to upload image' }, 500);
  }
});

// Content: Get page content
app.get("/make-server-8f021d59/content/:page", async (c) => {
  try {
    const page = c.req.param('page');
    const content = await kv.get(`content:${page}`);
    
    return c.json({ content: content || null });
  } catch (error) {
    console.error('Error fetching content:', error);
    return c.json({ error: 'Failed to fetch content' }, 500);
  }
});

// Content: Update page content (requires auth)
app.put("/make-server-8f021d59/content/:page", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    
    if (!accessToken || !accessToken.startsWith('session_')) {
      return c.json({ error: 'Unauthorized - please log in' }, 401);
    }

    const page = c.req.param('page');
    const contentData = await c.req.json();
    
    await kv.set(`content:${page}`, contentData);
    
    return c.json({ content: contentData });
  } catch (error) {
    console.error('Error updating content:', error);
    return c.json({ error: 'Failed to update content' }, 500);
  }
});

Deno.serve(app.fetch);