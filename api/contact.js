
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      message: "Method not allowed",
    });
  }

  try {
    const {
      name,
      phone,
      city,
      breed,
      age,
      help,
      open,
      when,
      consent,
    } = req.body || {};

    // Server-side validation
    if (
      typeof name !== "string" ||
      name.trim().length < 2 ||
      typeof phone !== "string" ||
      !open ||
      consent !== true
    ) {
      return res.status(400).json({
        message: "Please provide valid form details.",
      });
    }

    const digits = phone.replace(/\D/g, "").replace(/^91/, "");

    if (digits.length < 10 || digits.length > 15) {
      return res.status(400).json({
        message: "Invalid phone number.",
      });
    }

    // Prevent excessively large submissions
    const fields = { city, breed, age, help, open, when };

    for (const [key, value] of Object.entries(fields)) {
      if (
        value !== undefined &&
        (typeof value !== "string" || value.length > 2000)
      ) {
        return res.status(400).json({
          message: `Invalid ${key} value.`,
        });
      }
    }

    const { data, error } = await resend.emails.send({
      from: process.env.RESEND_FROM_EMAIL,
      to: process.env.CONTACT_EMAIL,
      subject: `New Dog Training Enquiry - ${name.trim()}`,
      text: `
            New enquiry received from the website.

            Name: ${name}
            Phone: ${phone}
            City: ${city || "Not provided"}

            Dog Details
            Breed: ${breed || "Not provided"}
            Age: ${age || "Not provided"}

            Training Requirements
            Concerns: ${help || "Not provided"}
            Residential Training: ${open}
            Preferred Timeline: ${when || "Not provided"}

            Consent: Yes
                `,
    });

    if (error) {
      console.error("Resend error:", error);

      return res.status(500).json({
        message: "Unable to send enquiry. Please try again.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Enquiry submitted successfully.",
    });

  } catch (error) {
    console.error("Contact API error:", error);

    return res.status(500).json({
      message: "Something went wrong. Please try again.",
    });
  }
};
