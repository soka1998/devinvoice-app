import Invoice from '../models/Invoice.js';

// Get all invoices (with optional status/currency filter)
export const getInvoices = async (req, res) => {
    try {
        //
        const { status, currency } = req.query;
        //
        const filter = {};
        if (status) filter.status = status;
        if (currency) filter.currency = currency;

        // 3. نجبدو الفواتير من MongoDB مرتبين من الأحدث للأقدم
        const invoices = await Invoice.find(filter).sort({
            createdAt: -1
        });
        //
        res.json({
            success: true,
            count: invoices.length,
            data: invoices,
        });


    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

//markInvoicePaid 
export const markInvoicePaid = async (req, res) => {
    try {
        console.log(' Postman sent:', req.body);
        // Get the invoice ID from the request parameters or give 
        const { paymentMethod } = req.body || {};
        console.log('From Postman:', paymentMethod);
        //
        const invoice = await Invoice.findByIdAndUpdate(
            req.params.id,
            {
                status: 'paid',
                paidAt: new Date(),
                paymentMethod: paymentMethod || 'Virement Bancaire',

            },
            { new: true }  // if true, return the modified document rather than the original. defaults to false (changed in 4.0)
        );

        //if not invoice with this id is found 
        if (!invoice) {
            return res.status(404).json({
                success: false,
                message: "Invoice not found",

            });
        }
        console.log('Saved payment method :', invoice.paymentMethod);

        // return the updated invoice
        res.json({
            success: true,
            data: invoice,
        });

    } catch (error) {
        // Handle errors 
        res.status(400).json({
            success: false,
            message: error.message,
        });

    }
};


// POST create a new invoice and save it 
export const createInvoice = async (req, res) => {
    try {
        const { client, dueDate, currency, items, notes } = req.body;

        // Autogenerate invoice number (e.g., INV-2026-001)
        const year = new Date().getFullYear();
        const count = await Invoice.countDocuments();
        const invoiceNumber = `INV-${year}-${String(count + 1).padStart(3, '0')}`;

        // Default due date to 30 days from today if not provided
        const defaultDueDate = new Date();
        defaultDueDate.setDate(defaultDueDate.getDate() + 30);

        const invoice = await Invoice.create({
            invoiceNumber,
            client,
            dueDate: dueDate || defaultDueDate,
            currency: currency || 'MAD',
            items,
            notes: notes || '',
        });
        // Send success response
        res.status(201).json({
            success: true,
            data: invoice,
        });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

