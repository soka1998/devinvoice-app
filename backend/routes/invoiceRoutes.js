import express from 'express';

import {
    getInvoices,
    createInvoice,
    markInvoicePaid,
    deleteInvoice,
    getPublicPortalInvoice,
} from '../controllers/invoiceController.js';



const router = express.Router();

//Public Client Portal Route must stay at the top above peotected routes later 
router.get('/portal/:portalToken', getPublicPortalInvoice);

router.get('/', getInvoices);

router.post('/', createInvoice);

router.patch('/:id/pay', markInvoicePaid);

router.delete('/:id', deleteInvoice);

export default router;

