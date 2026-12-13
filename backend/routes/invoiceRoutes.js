import express from 'express';

import {
    getInvoices,
    createInvoice,
    markInvoicePaid,
    deleteInvoice,
} from '../controllers/invoiceController.js';



const router = express.Router();

router.get('/', getInvoices);

router.post('/', createInvoice);

router.patch('/:id/pay', markInvoicePaid);

router.delete('/:id', deleteInvoice);

export default router;

