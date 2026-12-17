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

//markInvoicePaid : Mark an existing invoice as paid
export const markInvoicePaid = async (req, res) => {
    try {

        // Check the data received from Postman
        console.log(' Postman sent:', req.body);

        // Extract payment method from request body
        const { paymentMethod } = req.body || {};

        console.log('From Postman:', paymentMethod);

        // Find invoice by ID and update its payment details
        const invoice = await Invoice.findByIdAndUpdate(
            req.params.id,
            {
                status: 'paid',
                paidAt: new Date(), // Save current payment date
                paymentMethod: paymentMethod || 'Virement Bancaire', // Use default if not provided

            },
            { new: true }  // Return the updated invoice
        );

        // Check if the invoice exists
        if (!invoice) {
            return res.status(404).json({
                success: false,
                message: "Invoice not found",

            });
        }
        // Display the saved payment method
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

// delete an INVOICE by ID 
export const deleteInvoice = async (req, res) => {
    try {
        //Search for the invoice by ID and delete it from MONGODB
        const invoice = await
            //Invoice => model
            Invoice.findByIdAndDelete(req.params.id);

        //If no invoice is found with this ID 
        if (!invoice) {
            return res.status(404).json({
                success: false,
                message: 'Invoice NOT FOUND',
            });
        }

        //Return confirmation message 
        res.json({
            success: true,
            message: " INVOICE DELETED SUCCESSFULLY",
        });

    } catch (error) {
        // Handle errors 
        res.status(400).json({
            success: false,
            message: error.message,
        });
    }
};

// GET PUBLIC INVOICE FOR CLIENT PORTAL USING portalToken 

export const getPublicPortalInvoice = async (req, res) => {
    try {
        //Serach in MOongoDB using the portalToken from URL params 

        const invoice = await Invoice.findOne({
            portalToken: req.params.portalToken,
        });
        //If token doesnt match any invoice 
        if (!invoice) {
            return res.status(404).json({
                success: false,
                message: 'Invoice link is invalid or expired',
            });
        }
        //Return the invoice details to the client portal
        res.json({
            success: true,
            data: invoice,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            messgae: error.message,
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

