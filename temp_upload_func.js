const handleDocumentUpload = async (e, type) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
        Swal.fire({
            icon: 'error',
            title: 'ไฟล์ไม่ถูกต้อง',
            text: 'กรุณาเลือกไฟล์รูปภาพเท่านั้น',
            confirmButtonColor: '#9333ea'
        });
        return;
    }

    try {
        setIsUploadingDoc(true);
        const formData = new FormData();
        formData.append('image', file);
        formData.append('folder', 'dudung/advisors/documents');

        const uploadResponse = await axiosInstance.post('/upload/image', formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });

        if (uploadResponse.data.success) {
            const url = uploadResponse.data.data.url;

            const updateData = {};
            if (type === 'idCard') updateData.idCardUrl = url;
            if (type === 'certificate') updateData.certificateUrl = url;

            await axiosInstance.put(`/advisors/${advisor._id}`, updateData);
            await fetchAdvisorProfile();

            Swal.fire({
                icon: 'success',
                title: 'อัปเดตเอกสารสำเร็จ',
                text: 'ข้อมูลเอกสารของคุณได้รับการอัปเดตแล้ว',
                confirmButtonColor: '#9333ea',
                timer: 2000
            });
        }
    } catch (error) {
        console.error('Error uploading document:', error);
        Swal.fire({
            icon: 'error',
            title: 'เกิดข้อผิดพลาด',
            text: error.response?.data?.message || 'ไม่สามารถอัปโหลดเอกสารได้',
            confirmButtonColor: '#9333ea'
        });
    } finally {
        setIsUploadingDoc(false);
        if (idCardInputRef.current) idCardInputRef.current.value = '';
        if (certificateInputRef.current) certificateInputRef.current.value = '';
    }
};

