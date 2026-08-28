import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, HelpCircle, Package, RefreshCw, CreditCard, Truck, UserCheck, MessageSquare, ChevronDown, ChevronUp, Send, CheckCircle, Loader2 } from 'lucide-react';
import { supportService } from '../../services/api';
import toast from 'react-hot-toast';

const HELP_CARDS = [
  { icon: Package, title: "Your Orders", desc: "Track packages, view invoice, request cancelation", category: "Orders", link: "/profile?tab=orders" },
  { icon: RefreshCw, title: "Returns & Refunds", desc: "Return items, print shipping labels, track refunds", category: "Returns" },
  { icon: CreditCard, title: "Payments & Billing", desc: "Manage payment methods, FluxCart Pay, billing issues", category: "Payments" },
  { icon: Truck, title: "Shipping & Delivery", desc: "Pincode coverage, delivery speeds, track shipment", category: "Shipping" },
  { icon: UserCheck, title: "Account & Security", desc: "Password reset, Google OAuth, addresses, profile settings", category: "Account" },
  { icon: HelpCircle, title: "Dynamic Pricing", desc: "Learn how live algorithmic prices work", category: "Pricing" },
];

const CustomerServicePage = () => {
  const [faqs, setFaqs] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [searchVal, setSearchVal] = useState('');
  const [openFaqIdx, setOpenFaqIdx] = useState(null);
  const [loading, setLoading] = useState(true);

  // Ticket Form State
  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketCategory, setTicketCategory] = useState('Orders');
  const [ticketMessage, setTicketMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    fetchSupportData();
  }, []);

  const fetchSupportData = async () => {
    setLoading(true);
    try {
      const [faqData, ticketData] = await Promise.all([
        supportService.getFaqs(),
        supportService.getTickets()
      ]);
      setFaqs(faqData || []);
      setTickets(ticketData || []);
    } catch {
      toast.error('Failed to load support center');
    } finally {
      setLoading(false);
    }
  };

  const handleTicketSubmit = async (e) => {
    e.preventDefault();
    if (!ticketSubject.trim() || !ticketMessage.trim()) {
      toast.error('Subject and message are required');
      return;
    }
    setSubmitting(true);
    try {
      const t = await supportService.createTicket({
        subject: ticketSubject.trim(),
        category: ticketCategory,
        message: ticketMessage.trim()
      });
      setTickets([t, ...tickets]);
      toast.success('Support ticket submitted successfully!');
      setTicketSubject('');
      setTicketMessage('');
    } catch (err) {
      toast.error(err.message || 'Failed to submit ticket');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredFaqs = faqs.filter(f =>
    f.question.toLowerCase().includes(searchVal.toLowerCase()) ||
    f.answer.toLowerCase().includes(searchVal.toLowerCase()) ||
    f.category.toLowerCase().includes(searchVal.toLowerCase())
  );

  return (
    <div className="help-center-container">
      {/* Help Hero & Search */}
      <div className="help-hero">
        <h1>Welcome to FluxCart Customer Service</h1>
        <p>How can we help you today? Search help topics, view FAQs, or submit a support ticket.</p>

        <div className="help-search-bar">
          <Search size={20} className="search-icon" />
          <input
            type="text"
            placeholder="Search help, e.g. 'track order', 'returns', 'refund speed', 'payment'..."
            value={searchVal}
            onChange={(e) => setSearchVal(e.target.value)}
          />
        </div>
      </div>

      {/* Quick Category Cards */}
      <div className="help-cards-grid">
        {HELP_CARDS.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div
              key={idx}
              className="help-card"
              onClick={() => {
                if (card.link) navigate(card.link);
                else setSearchVal(card.category);
              }}
            >
              <div className="help-card-icon"><Icon size={24} color="#4f46e5" /></div>
              <h3>{card.title}</h3>
              <p>{card.desc}</p>
            </div>
          );
        })}
      </div>

      {/* FAQ Accordion Section */}
      <div className="help-faq-section">
        <h2>Frequently Asked Questions</h2>
        <div className="faq-list">
          {filteredFaqs.length > 0 ? (
            filteredFaqs.map((faq, idx) => (
              <div key={idx} className="faq-item">
                <div
                  className="faq-question"
                  onClick={() => setOpenFaqIdx(openFaqIdx === idx ? null : idx)}
                >
                  <span className="faq-tag">{faq.category}</span>
                  <span className="faq-q-text">{faq.question}</span>
                  {openFaqIdx === idx ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                </div>

                {openFaqIdx === idx && (
                  <div className="faq-answer">
                    <p>{faq.answer}</p>
                  </div>
                )}
              </div>
            ))
          ) : (
            <p className="no-faqs">No matching FAQs found for "{searchVal}". Submit a support ticket below.</p>
          )}
        </div>
      </div>

      {/* Contact Support & Ticket Submission Form */}
      <div className="support-ticket-section">
        <div className="ticket-form-card glass-panel">
          <div className="section-title-box">
            <MessageSquare size={22} color="#4f46e5" />
            <h2>Contact Customer Support</h2>
          </div>
          <p>Can't find what you're looking for? Fill out the form below and our team will get back to you within 2 hours.</p>

          <form onSubmit={handleTicketSubmit}>
            <div className="form-row">
              <div className="form-group flex-1">
                <label>Issue Subject *</label>
                <input
                  type="text"
                  placeholder="e.g. Order #104 delivery delay inquiry"
                  value={ticketSubject}
                  onChange={(e) => setTicketSubject(e.target.value)}
                  className="input"
                  required
                />
              </div>

              <div className="form-group flex-1">
                <label>Category</label>
                <select
                  value={ticketCategory}
                  onChange={(e) => setTicketCategory(e.target.value)}
                  className="input"
                >
                  <option value="Orders">Orders & Shipment</option>
                  <option value="Returns">Returns & Refunds</option>
                  <option value="Payments">Payments & Billing</option>
                  <option value="Shipping">Shipping & Pincode</option>
                  <option value="Account">Account & Login</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label>Detailed Message *</label>
              <textarea
                placeholder="Please describe your issue, order ID, or question in detail..."
                value={ticketMessage}
                onChange={(e) => setTicketMessage(e.target.value)}
                className="input"
                rows={4}
                required
              />
            </div>

            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? 'Submitting Ticket...' : 'Submit Support Ticket'}
            </button>
          </form>
        </div>

        {/* Existing Tickets History */}
        {tickets.length > 0 && (
          <div className="tickets-history-card">
            <h3>Your Recent Support Tickets</h3>
            <div className="tickets-list">
              {tickets.map((t) => (
                <div key={t.id} className="ticket-item-row">
                  <div className="ticket-info">
                    <span className="ticket-id">Ticket #{t.id}</span>
                    <h4 className="ticket-subject">{t.subject}</h4>
                    <span className="ticket-cat">{t.category} • {new Date(t.created_at).toLocaleDateString()}</span>
                  </div>
                  <span className={`ticket-status ${t.status.toLowerCase()}`}>
                    <CheckCircle size={14} /> {t.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CustomerServicePage;
