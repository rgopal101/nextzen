<?php
require_once __DIR__ . '/db.php';

/** Read a JSON site_settings value by key. */
function setting(string $key, $default = null)
{
    static $cache = [];
    if (array_key_exists($key, $cache)) return $cache[$key];
    $row = db_one('SELECT `value` FROM site_settings WHERE `key` = ?', [$key]);
    $val = $row ? json_decode($row['value'], true) : null;
    return $cache[$key] = ($val === null ? $default : $val);
}

/** Replace {{placeholders}} in a template string. */
function render_template(string $tpl, array $vars): string
{
    foreach ($vars as $k => $v) {
        $tpl = str_replace(['{{' . $k . '}}', '{{ ' . $k . ' }}'], (string)$v, $tpl);
    }
    return $tpl;
}

/** Load an email template row by slug. */
function email_template(string $slug): ?array
{
    return db_one('SELECT * FROM email_templates WHERE slug = ?', [$slug]);
}

/**
 * Send an HTML email through PHP mail(). Returns true on success.
 * Configure MAIL_FROM / MAIL_FROM_NAME in config.php if you need custom values.
 */
function send_mail(string $to, string $subject, string $htmlBody, ?string $replyTo = null): bool
{
    if (!$to || !filter_var($to, FILTER_VALIDATE_EMAIL)) return false;

    $company  = setting('company', []);
    $fromName = defined('MAIL_FROM_NAME') ? MAIL_FROM_NAME : ($company['name'] ?? 'Website');
    $fromAddr = defined('MAIL_FROM') ? MAIL_FROM : ($company['email'] ?? ('no-reply@' . ($_SERVER['HTTP_HOST'] ?? 'localhost')));

    $headers = [
        'MIME-Version: 1.0',
        'Content-Type: text/html; charset=UTF-8',
        'From: ' . sprintf('%s <%s>', $fromName, $fromAddr),
    ];
    if ($replyTo && filter_var($replyTo, FILTER_VALIDATE_EMAIL)) $headers[] = 'Reply-To: ' . $replyTo;

    return @mail($to, $subject, $htmlBody, implode("\r\n", $headers));
}

/** Notify the admin (and acknowledge the visitor) about a new lead. */
function notify_new_lead(array $lead): void
{
    $company   = setting('company', []);
    $notify    = setting('notification_email', $company['email'] ?? null);
    if (is_array($notify)) $notify = $notify['email'] ?? null;

    $vars = [
        'name'        => $lead['name'] ?? '',
        'email'       => $lead['email'] ?? '',
        'phone'       => $lead['phone'] ?? '',
        'message'     => nl2br(htmlspecialchars((string)($lead['message'] ?? ''))),
        'source_page' => $lead['source_page'] ?? '',
        'date'        => date('d M Y, H:i'),
        'company'     => $company['name'] ?? '',
    ];

    // --- admin notification
    if ($notify) {
        $tpl = email_template('new-lead');
        $subject = $tpl ? render_template($tpl['subject'], $vars) : 'New enquiry from ' . $vars['name'];
        $body    = $tpl ? render_template((string)$tpl['body'], $vars) : "
            <h2>New enquiry</h2>
            <p><strong>Name:</strong> {$vars['name']}</p>
            <p><strong>Email:</strong> {$vars['email']}</p>
            <p><strong>Phone:</strong> {$vars['phone']}</p>
            <p><strong>Page:</strong> {$vars['source_page']}</p>
            <p><strong>Message:</strong><br>{$vars['message']}</p>
            <p style=\"color:#888\">Received {$vars['date']}</p>";
        send_mail($notify, $subject, $body, $lead['email'] ?? null);
    }

    // --- visitor auto-reply (only when a template exists)
    $auto = email_template('lead-autoreply');
    if ($auto && !empty($lead['email'])) {
        send_mail(
            $lead['email'],
            render_template($auto['subject'], $vars),
            render_template((string)$auto['body'], $vars)
        );
    }
}

/** Email an invoice link/summary to a client. */
function send_invoice_mail(array $invoice, string $to): bool
{
    $company = setting('company', []);
    $vars = [
        'invoice_number' => $invoice['invoice_number'] ?? '',
        'client_name'    => $invoice['client_name'] ?? '',
        'total'          => $invoice['total'] ?? '',
        'due_date'       => $invoice['due_date'] ?? '',
        'status'         => $invoice['status'] ?? '',
        'company'        => $company['name'] ?? '',
    ];
    $tpl = email_template('invoice');
    $subject = $tpl ? render_template($tpl['subject'], $vars) : 'Invoice ' . $vars['invoice_number'];
    $body    = $tpl ? render_template((string)$tpl['body'], $vars) : "
        <h2>Invoice {$vars['invoice_number']}</h2>
        <p>Dear {$vars['client_name']},</p>
        <p>Please find the details of your invoice below.</p>
        <p><strong>Amount:</strong> {$vars['total']}<br>
           <strong>Due date:</strong> {$vars['due_date']}<br>
           <strong>Status:</strong> {$vars['status']}</p>
        <p>Regards,<br>{$vars['company']}</p>";
    return send_mail($to, $subject, $body);
}
