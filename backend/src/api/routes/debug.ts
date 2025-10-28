import { Router, Request, Response } from 'express';
import { supabase } from '../../lib/supabase';

const router = Router();

// GET all contents for debugging
router.get('/contents/:domainId', async (req: Request, res: Response) => {
  try {
    const { domainId } = req.params;

    const { data, error } = await supabase
      .from('contents')
      .select('id, url, title, created_at')
      .eq('domain_id', domainId)
      .order('created_at', { ascending: false });

    if (error) throw error;

    res.json({
      success: true,
      count: data?.length || 0,
      records: data || []
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

export default router;
