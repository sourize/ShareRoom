import { useState, useRef } from 'react'
import { Paperclip, Send, X, Image, Film, FileText } from 'lucide-react'
import { getFileType, formatFileSize, createFilePreviewUrl, revokeFilePreviewUrl } from '../../utils/fileHelpers'
import './ChatInput.css'

function ChatInput({ onSendMessage, onSendFile }) {
    const [message, setMessage] = useState('')
    const [selectedFile, setSelectedFile] = useState(null)
    const [previewUrl, setPreviewUrl] = useState(null)
    const [isDragging, setIsDragging] = useState(false)
    const fileInputRef = useRef(null)
    const textareaRef = useRef(null)

    const handleSubmit = (e) => {
        e.preventDefault()

        if (selectedFile) {
            onSendFile({
                file: selectedFile,
                fileName: selectedFile.name,
                fileSize: formatFileSize(selectedFile.size),
                fileType: getFileType(selectedFile),
                fileUrl: previewUrl
            })
            clearFile()
        } else if (message.trim()) {
            onSendMessage(message.trim())
            setMessage('')
        }

        // Reset textarea height
        if (textareaRef.current) {
            textareaRef.current.style.height = 'auto'
        }
    }

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault()
            handleSubmit(e)
        }
    }

    const handleTextChange = (e) => {
        setMessage(e.target.value)

        // Auto-expand textarea
        const textarea = e.target
        textarea.style.height = 'auto'
        textarea.style.height = Math.min(textarea.scrollHeight, 150) + 'px'
    }

    const handleFileSelect = (e) => {
        const file = e.target.files?.[0]
        if (file) {
            selectFile(file)
        }
    }

    const selectFile = (file) => {
        // Cleanup previous preview
        if (previewUrl) {
            revokeFilePreviewUrl(previewUrl)
        }

        setSelectedFile(file)

        // Create preview for images and videos
        const fileType = getFileType(file)
        if (fileType === 'image' || fileType === 'video') {
            setPreviewUrl(createFilePreviewUrl(file))
        } else {
            setPreviewUrl(null)
        }
    }

    const clearFile = () => {
        if (previewUrl) {
            revokeFilePreviewUrl(previewUrl)
        }
        setSelectedFile(null)
        setPreviewUrl(null)
        if (fileInputRef.current) {
            fileInputRef.current.value = ''
        }
    }

    const handleDragOver = (e) => {
        e.preventDefault()
        setIsDragging(true)
    }

    const handleDragLeave = (e) => {
        e.preventDefault()
        setIsDragging(false)
    }

    const handleDrop = (e) => {
        e.preventDefault()
        setIsDragging(false)

        const file = e.dataTransfer.files?.[0]
        if (file) {
            selectFile(file)
        }
    }

    const getFileIcon = () => {
        if (!selectedFile) return null
        const type = getFileType(selectedFile)
        switch (type) {
            case 'image': return <Image size={20} />
            case 'video': return <Film size={20} />
            default: return <FileText size={20} />
        }
    }

    return (
        <div
            className={`chat-input-container ${isDragging ? 'dragging' : ''}`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
        >
            {/* File Preview */}
            {selectedFile && (
                <div className="file-preview-bar">
                    <div className="file-preview-info">
                        <div className="file-preview-icon">{getFileIcon()}</div>
                        {previewUrl && getFileType(selectedFile) === 'image' && (
                            <img src={previewUrl} alt="Preview" className="file-preview-thumb" />
                        )}
                        <div className="file-preview-details">
                            <span className="file-preview-name">{selectedFile.name}</span>
                            <span className="file-preview-size">{formatFileSize(selectedFile.size)}</span>
                        </div>
                    </div>
                    <button className="file-preview-remove" onClick={clearFile}>
                        <X size={18} />
                    </button>
                </div>
            )}

            <form className="chat-input-form" onSubmit={handleSubmit}>
                <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileSelect}
                    className="file-input-hidden"
                    accept="image/*,video/*,.pdf,.doc,.docx,.txt"
                />

                <button
                    type="button"
                    className="attach-button"
                    onClick={() => fileInputRef.current?.click()}
                    title="Attach file"
                >
                    <Paperclip size={20} />
                </button>

                <textarea
                    ref={textareaRef}
                    className="chat-textarea"
                    placeholder={selectedFile ? 'Add a message or send file...' : 'Type a message...'}
                    value={message}
                    onChange={handleTextChange}
                    onKeyDown={handleKeyDown}
                    rows={1}
                />

                <button
                    type="submit"
                    className="send-button"
                    disabled={!message.trim() && !selectedFile}
                    title="Send"
                >
                    <Send size={20} />
                </button>
            </form>

            {isDragging && (
                <div className="drop-overlay">
                    <div className="drop-message">
                        <Paperclip size={32} />
                        <span>Drop file to upload</span>
                    </div>
                </div>
            )}
        </div>
    )
}

export default ChatInput
