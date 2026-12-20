import { useState } from "react";

function ContactForm() {

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [message, setMessage] = useState("");
    const [response, setResponse] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const res = await fetch(
                "http://localhost:5000/api/contact",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        name,
                        email,
                        message
                    })
                }
            );

            if (!res.ok) {
                throw new Error("Request failed");
            }

            const data = await res.json();
            setResponse(data.message);

        } catch {
            setResponse("Unable to connect to backend.");
        }
    };

    return (
        <div>
            <h1>Contact Arianna Enterprises</h1>

            <form onSubmit={handleSubmit}>
                <input
                    type="text"
                    placeholder="Enter Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                />

                <br />

                <input
                    type="email"
                    placeholder="Enter Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                />

                <br />

                <textarea
                    placeholder="Enter Message"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    required
                />

                <br />

                <button type="submit">Submit</button>
            </form>

            <p>{response}</p>
        </div>
    );
}

export default ContactForm;