import './ContactList.css';
import { useEffect, useState } from 'react';
import axios from "axios";

function ContactList() {
  const [contact, setContact] = useState([]);

  const getAllContact = async () => {
    try {
      const token = localStorage.getItem("accessToken");
      const res = await axios.get("http://localhost:5050/api/user/getAllContact", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setContact(res.data?.data || []);
    } catch (error) {
      console.error("Error feching contact list", error);
    }
  };

  useEffect(() => {
    getAllContact();
  }, []);

  return (
    <div className="contact-page">
      <div className="contact-table">
        <div className="Contact-tital">
          <div><p>No</p></div>
          <div><p>Full Name</p></div>
          <div><p>Email</p></div>
          <div><p>Mobile No</p></div>
          <div><p>Message</p></div>
        </div>

        <div className="contactlist-user">
          {contact.length === 0 ? (
            <p className="contact-empty">No contact messages yet.</p>
          ) : (
            contact.map((e, index) => (
              <div key={e._id || index} className="Contact-tital-user">
                <div><p>{index + 1}</p></div>
                <div><p>{e.fullname}</p></div>
                <div><p>{e.email}</p></div>
                <div><p>{e.phonenumber}</p></div>
                <div><p>{e.messege}</p></div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default ContactList;
