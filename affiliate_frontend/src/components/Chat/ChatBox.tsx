import { useNavigate, useParams } from 'react-router-dom';
import { useState, useRef, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import moment from 'moment';
import { AppDispatch, RootState } from '../../store/storeRout';
import {
  getTicketResponse,
  clearTicketDetails,
} from '../../store/slices/getTicketResponse';
import { postTicketResponse } from '../../store/slices/postTicketResponseSlice';
import { IMG_URL } from '../../util/siteConfig';

import UserOne from '../../images/user/user-01.png';
import { IoArrowBack } from 'react-icons/io5';
import { HiPaperClip } from 'react-icons/hi';
import { updateTicketStatus } from '../../store/slices/ticketStatusSlice';
import DefaultImg from '../../images/Default_User.jpg';

const ChatBox = () => {
  const { id } = useParams();
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const userType = Number(localStorage.getItem('user_type'));

  const { ticket } = useSelector(
    (
      state: RootState,
    ): { ticket: any; loading: boolean; error: string | null } =>
      state.getTicketResponse,
  );
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState('');
  const [attachment, setAttachment] = useState<File | null>(null);
  const [showStatusDropdown, setShowStatusDropdown] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState(ticket?.status || '');
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    dispatch(getTicketResponse(id));
    return () => {
      dispatch(clearTicketDetails());
    };
  }, [dispatch, id]);

  useEffect(() => {
    const interval = setInterval(() => {
      dispatch(getTicketResponse(id));
    }, 60000);

    return () => clearInterval(interval);
  }, [dispatch, id]);

  useEffect(() => {
    if (ticket?.responses) {
      const mapped = ticket.responses.map((msg: any) => {
        const isMe =
          (userType === 1 && msg.responder_type === 'users') ||
          (userType === 2 && msg.responder_type === 'admin');
        return {
          sender: isMe ? 'me' : 'them',
          text: msg.message,
          attachment: msg.attachment,
          time: moment(msg.updated_at).calendar(),
          label: isMe ? 'You' : userType === 1 ? 'Admin' : 'User',
        };
      });
      setMessages(mapped);
      setSelectedStatus(ticket.status);
    }
  }, [ticket, userType]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim() && !attachment) return;

    const messageText = input.trim() || attachment?.name || '';

    setMessages((prev) => [
      ...prev,
      {
        sender: 'me',
        text: messageText,
        time: moment().format('hh:mm A'),
        label: 'You',
        attachment: attachment || null,
      },
    ]);

    await dispatch(
      postTicketResponse({ id, message: messageText, attachment }),
    );
    await dispatch(getTicketResponse(id));
    setInput('');
    setAttachment(null);
  };

  const getStatusOptions = () => {
    if (userType === 1) {
      // User
      if (selectedStatus === 'open') return ['closed', 'open'];
      if (selectedStatus === 'closed') return ['open', 'closed'];
    } else if (userType === 2) {
      // Admin
      if (selectedStatus === 'open') return ['closed', 'in_progress', 'open'];
      if (selectedStatus === 'in_progress') return ['closed', 'in_progress'];
      if (selectedStatus === 'closed') return ['open', 'closed'];
    }
    return [];
  };

  const statusOptions = getStatusOptions();

  const responderDetails = ticket?.responder_details;

  return (
    <div
      className="mx-auto mt-6 p-4 sm:p-6 bg-white rounded-2xl shadow-lg dark:bg-boxdark dark:border dark:border-strokedark transition-all 
  h-[calc(100vh)] sm:h-[calc(100vh-10rem)] lg:h-[calc(100vh-12rem)] 
  overflow-hidden flex flex-col"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <button
          onClick={() => navigate('/support/tickets')}
          className="flex items-center gap-1 text-sm text-primary border border-primary px-3 py-1.5 rounded-md hover:bg-primary hover:text-white transition-colors"
        >
          <IoArrowBack className="text-base" />
          <span>Back</span>
        </button>

        <div className="flex items-center gap-3">
          <img
            src={
              responderDetails?.profile_image &&
              responderDetails?.profile_image !== 'null' &&
              responderDetails?.profile_image !== 'undefined' &&
              String(responderDetails?.profile_image).trim() !== ''
                ? `${IMG_URL}/${responderDetails?.profile_image}?v=${new Date().getTime()}`
                : responderDetails?.profile_logo &&
                  responderDetails?.profile_logo !== 'null' &&
                  responderDetails?.profile_logo !== 'undefined' &&
                  String(responderDetails?.profile_logo).trim() !== ''
                ? `${IMG_URL}/${responderDetails?.profile_logo}?v=${new Date().getTime()}`
                : DefaultImg
            }
            alt="User"
            className="h-12 w-12 rounded-full border-2 border-primary"
          />
          <span className="text-lg sm:text-xl font-semibold text-black dark:text-white">
            {responderDetails?.full_name}
          </span>
        </div>
      </div>

      {/* Ticket Info */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6 text-sm sm:text-base text-gray-700 dark:text-gray-300">
        <div className="flex items-center gap-2 col-span-1 sm:col-span-2 lg:col-span-1">
          <strong>Status:</strong>
          <span className="font-medium capitalize">{selectedStatus}</span>
          <button
            onClick={() => setShowStatusDropdown(!showStatusDropdown)}
            className="text-xs bg-primary text-white px-2 py-1 rounded-md hover:bg-primary-dark transition"
          >
            Change
          </button>
        </div>
        <div>
          <strong>Subject:</strong> {ticket?.subject}
        </div>
        <div>
          <strong>Transaction ID:</strong> {ticket?.tranjection_id}
        </div>
        <div>
          <strong>Priority:</strong> {ticket?.priority}
        </div>
        {showStatusDropdown && (
          <div className="col-span-full">
            <select
              value={selectedStatus}
              onChange={async (e) => {
                const newStatus = e.target.value;
                setSelectedStatus(newStatus);
                setShowStatusDropdown(false);
                if (id) {
                  await dispatch(updateTicketStatus({ id, status: newStatus }));
                }
              }}
              className="mt-2 w-full sm:w-64 border px-3 py-2 rounded-md bg-white dark:bg-form-input dark:text-white dark:border-strokedark"
            >
              {statusOptions.map((status) => (
                <option key={status} value={status}>
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>
      <div className="mb-6">
        <strong>Description:</strong> {ticket?.description}
      </div>

      {/* Chat Messages */}
      <div className="h-[400px] overflow-y-auto border rounded-2xl p-4 mb-6 bg-gray-50 dark:bg-meta-4 dark:border-strokedark">
        {messages.map((msg, idx) => {
          const isLast = idx === messages.length - 1;
          return (
            <div
              key={idx}
              ref={isLast ? messagesEndRef : null}
              className={`mb-4 max-w-[85%] ${
                msg.sender === 'me' ? 'ml-auto text-right' : 'text-left'
              }`}
            >
              <div className="text-xs text-gray-500 mb-1 dark:text-gray-300">
                {msg.label} • {msg.time}
              </div>
              <div
                className={`inline-block p-4 rounded-2xl shadow-sm ${
                  msg.sender === 'me'
                    ? 'bg-blue-500 text-white'
                    : 'bg-white text-black dark:bg-gray-700 dark:text-white'
                }`}
              >
                {msg.text && <div>{msg.text}</div>}
                {msg.attachment && (
                  <a
                    href={`${IMG_URL}/${msg.attachment}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block mt-2"
                  >
                    {/\.(jpg|jpeg|png|gif)$/i.test(msg.attachment) ? (
                      <img
                        src={`${IMG_URL}/${msg.attachment}`}
                        alt="attachment"
                        className="max-h-40 rounded border mt-1"
                      />
                    ) : (
                      <span className="text-sm underline text-blue-200 dark:text-blue-400">
                        View Attachment
                      </span>
                    )}
                  </a>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Message Input */}
      <form
        className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center"
        onSubmit={async (e) => {
          e.preventDefault();
          await sendMessage();
        }}
      >
        <input
          type="file"
          ref={fileInputRef}
          onChange={(e) => setAttachment(e.target.files?.[0] || null)}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="p-2 text-lg rounded-lg bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600"
          title="Attach file"
        >
          <HiPaperClip />
        </button>
        <input
          type="text"
          className="flex-1 border rounded-lg px-4 py-2 dark:bg-form-input dark:border-strokedark dark:text-white"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type a message..."
        />
        <button
          type="submit"
          className="bg-primary text-white px-5 py-2 rounded-lg hover:bg-primary-dark transition"
        >
          Send
        </button>
      </form>

      {attachment && (
        <div className="mt-3 text-sm text-green-600 dark:text-green-400 flex items-center gap-2">
          <strong>{attachment.name}</strong>
          <button
            className="text-red-500 hover:text-red-700"
            onClick={() => setAttachment(null)}
          >
            ✖
          </button>
        </div>
      )}
    </div>
  );
};

export default ChatBox;
