package com.example.vehicleaccess.service;

import com.example.vehicleaccess.dto.BillingReceiptDTO;
import jakarta.mail.internet.MimeMessage;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import org.thymeleaf.TemplateEngine;
import org.thymeleaf.context.Context;

@Service
public class EmailService {

    @Autowired
    private JavaMailSender mailSender;

    @Autowired
    private TemplateEngine templateEngine;

    public void sendBillingReceipt(BillingReceiptDTO dto) {
        if (dto.getOwnerEmail() == null || dto.getOwnerEmail().trim().isEmpty()) {
            return; // No email provided
        }

        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setTo(dto.getOwnerEmail());
            helper.setSubject("🚗 Parking Bill Receipt - " + dto.getVehicleNumber());

            Context context = new Context();
            context.setVariable("receipt", dto);

            String htmlContent = templateEngine.process("billing-receipt", context);

            helper.setText(htmlContent, true);

            mailSender.send(message);

        } catch (Exception e) {
            // Log the error but do not throw further to prevent blocking the exit API
            System.err.println("Failed to send billing email to: " + dto.getOwnerEmail() + " Error: " + e.getMessage());
        }
    }
}
