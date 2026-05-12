package com.zhxy.message.controller;

import cn.hutool.core.util.StrUtil;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.zhxy.common.core.PageResult;
import com.zhxy.common.core.Result;
import com.zhxy.message.entity.*;
import com.zhxy.message.service.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.*;

@RestController
@RequestMapping("/api/admin/message")
public class MessageController {

    private final SmsTemplateService smsTemplateService;
    private final SmsLogService smsLogService;
    private final EmailTemplateService emailTemplateService;
    private final EmailLogService emailLogService;
    private final SmsSender smsSender;
    private final MailService mailService;

    public MessageController(SmsTemplateService smsTemplateService,
                             SmsLogService smsLogService,
                             EmailTemplateService emailTemplateService,
                             EmailLogService emailLogService,
                             SmsSender smsSender,
                             @Autowired(required = false) MailService mailService) {
        this.smsTemplateService = smsTemplateService;
        this.smsLogService = smsLogService;
        this.emailTemplateService = emailTemplateService;
        this.emailLogService = emailLogService;
        this.smsSender = smsSender;
        this.mailService = mailService;
    }

    @GetMapping("/sms/templates")
    public Result<List<SmsTemplate>> listSmsTemplates() {
        return Result.ok(smsTemplateService.list());
    }

    @PostMapping("/sms/templates")
    public Result<?> createSmsTemplate(@RequestBody SmsTemplate template) {
        smsTemplateService.save(template);
        return Result.ok();
    }

    @PutMapping("/sms/templates/{id}")
    public Result<?> updateSmsTemplate(@PathVariable Long id, @RequestBody SmsTemplate template) {
        template.setId(id);
        smsTemplateService.updateById(template);
        return Result.ok();
    }

    @DeleteMapping("/sms/templates/{id}")
    public Result<?> deleteSmsTemplate(@PathVariable Long id) {
        smsTemplateService.removeById(id);
        return Result.ok();
    }

    @PostMapping("/sms/send")
    public Result<?> sendSms(@RequestBody Map<String, Object> params) {
        @SuppressWarnings("unchecked")
        List<String> phones = (List<String>) params.get("phones");
        Long templateId = params.get("templateId") != null ? ((Number) params.get("templateId")).longValue() : null;
        String content = (String) params.get("content");

        SmsTemplate template = templateId != null ? smsTemplateService.getById(templateId) : null;
        int success = 0;
        for (String phone : phones) {
            boolean sent = smsSender.send(phone,
                template != null ? "智慧校友" : "",
                template != null ? template.getTemplateCode() : "",
                content);

            SmsLog log = new SmsLog();
            log.setTemplateId(templateId);
            log.setPhone(phone);
            log.setContent(content);
            log.setSendStatus(sent ? 1 : 0);
            log.setSendTime(LocalDateTime.now());
            log.setSendResult(sent ? "发送成功" : "发送失败");
            smsLogService.save(log);
            if (sent) success++;
        }
        return Result.ok(Map.of("total", phones.size(), "success", success));
    }

    @GetMapping("/sms/logs/page")
    public Result<PageResult<SmsLog>> smsLogPage(
            @RequestParam(defaultValue = "1") int page, @RequestParam(defaultValue = "20") int size) {
        LambdaQueryWrapper<SmsLog> qw = new LambdaQueryWrapper<>();
        qw.orderByDesc(SmsLog::getCreateTime);
        Page<SmsLog> p = smsLogService.page(new Page<>(page, size), qw);
        return Result.ok(new PageResult<>(p.getTotal(), page, size, p.getRecords()));
    }

    @GetMapping("/email/templates")
    public Result<List<EmailTemplate>> listEmailTemplates() {
        return Result.ok(emailTemplateService.list());
    }

    @PostMapping("/email/templates")
    public Result<?> createEmailTemplate(@RequestBody EmailTemplate template) {
        emailTemplateService.save(template);
        return Result.ok();
    }

    @PutMapping("/email/templates/{id}")
    public Result<?> updateEmailTemplate(@PathVariable Long id, @RequestBody EmailTemplate template) {
        template.setId(id);
        emailTemplateService.updateById(template);
        return Result.ok();
    }

    @DeleteMapping("/email/templates/{id}")
    public Result<?> deleteEmailTemplate(@PathVariable Long id) {
        emailTemplateService.removeById(id);
        return Result.ok();
    }

    @PostMapping("/email/send")
    public Result<?> sendEmail(@RequestBody Map<String, Object> params) {
        if (mailService == null) {
            return Result.fail("邮件服务未配置，请在 application.yml 中配置 spring.mail");
        }
        @SuppressWarnings("unchecked")
        List<String> emails = (List<String>) params.get("emails");
        Long templateId = params.get("templateId") != null ? ((Number) params.get("templateId")).longValue() : null;
        String subject = (String) params.get("subject");
        String content = (String) params.get("content");

        int success = 0;
        for (String email : emails) {
            boolean sent = mailService.send(email, subject, content);

            EmailLog log = new EmailLog();
            log.setTemplateId(templateId);
            log.setToEmail(email);
            log.setSubject(subject);
            log.setContent(content);
            log.setSendStatus(sent ? 1 : 0);
            log.setSendTime(LocalDateTime.now());
            emailLogService.save(log);
            if (sent) success++;
        }
        return Result.ok(Map.of("total", emails.size(), "success", success));
    }

    @GetMapping("/email/logs/page")
    public Result<PageResult<EmailLog>> emailLogPage(
            @RequestParam(defaultValue = "1") int page, @RequestParam(defaultValue = "20") int size) {
        LambdaQueryWrapper<EmailLog> qw = new LambdaQueryWrapper<>();
        qw.orderByDesc(EmailLog::getCreateTime);
        Page<EmailLog> p = emailLogService.page(new Page<>(page, size), qw);
        return Result.ok(new PageResult<>(p.getTotal(), page, size, p.getRecords()));
    }
}
