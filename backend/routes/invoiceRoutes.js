import express from 'express';

import {
    getInvoices,
    createInvoice,
    markInvoicePaid,
} from '../controllers/invoiceController.js';



const router = express.Router();

router.get('/', getInvoices);

router.post('/', createInvoice);

router.patch('/:id/pay', markInvoicePaid);

export default router;

