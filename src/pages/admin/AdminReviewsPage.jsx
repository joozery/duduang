import React, { useState, useEffect } from 'react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import axiosInstance from '../../services/axios';
import { Star, Trash2, Eye, Search, Filter, Loader2 } from 'lucide-react';
import Swal from 'sweetalert2';
import { format } from 'date-fns';
import { th } from 'date-fns/locale';

export const AdminReviewsPage = () => {
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterRating, setFilterRating] = useState('all'); // all, 1, 2, 3, 4, 5

    useEffect(() => {
        fetchReviews();
    }, []);

    const fetchReviews = async () => {
        try {
            setLoading(true);
            const response = await axiosInstance.get('/reviews/all');
            if (response.data.success) {
                setReviews(response.data.data || []);
            }
        } catch (error) {
            console.error('Error fetching reviews:', error);
            Swal.fire({
                icon: 'error',
                title: 'เกิดข้อผิดพลาด',
                text: 'ไม่สามารถโหลดข้อมูลรีวิวได้'
            });
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (reviewId) => {
        const result = await Swal.fire({
            title: 'ยืนยันการลบ?',
            text: 'คุณต้องการลบรีวิวนี้หรือไม่?',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#6b7280',
            confirmButtonText: 'ลบ',
            cancelButtonText: 'ยกเลิก'
        });

        if (result.isConfirmed) {
            try {
                await axiosInstance.delete(`/reviews/${reviewId}`);
                Swal.fire({
                    icon: 'success',
                    title: 'ลบสำเร็จ',
                    text: 'ลบรีวิวเรียบร้อยแล้ว',
                    timer: 2000,
                    showConfirmButton: false
                });
                fetchReviews();
            } catch (error) {
                console.error('Error deleting review:', error);
                Swal.fire({
                    icon: 'error',
                    title: 'เกิดข้อผิดพลาด',
                    text: error.response?.data?.message || 'ไม่สามารถลบรีวิวได้'
                });
            }
        }
    };

    const filteredReviews = reviews
        .filter(review => {
            if (filterRating === 'all') return true;
            return review.rating === parseInt(filterRating);
        })
        .filter(review => {
            if (!searchTerm) return true;
            const search = searchTerm.toLowerCase();
            return (
                review.user?.name?.toLowerCase().includes(search) ||
                review.advisor?.displayName?.toLowerCase().includes(search) ||
                review.comment?.toLowerCase().includes(search)
            );
        });

    const stats = {
        total: reviews.length,
        average: reviews.length > 0
            ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
            : 0,
        fiveStar: reviews.filter(r => r.rating === 5).length,
        fourStar: reviews.filter(r => r.rating === 4).length,
        threeStar: reviews.filter(r => r.rating === 3).length,
        twoStar: reviews.filter(r => r.rating === 2).length,
        oneStar: reviews.filter(r => r.rating === 1).length
    };

    return (
        <AdminLayout>
            <div className="p-6 bg-gray-50 min-h-screen">
                {/* Header */}
                <div className="mb-6">
                    <h1 className="text-2xl font-bold text-gray-900">จัดการรีวิว</h1>
                    <p className="text-gray-500">ดูและจัดการรีวิวทั้งหมดในระบบ</p>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-1 md:grid-cols-6 gap-4 mb-6">
                    <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-4 border border-purple-100">
                        <p className="text-sm text-gray-600 mb-2">รีวิวทั้งหมด</p>
                        <p className="text-4xl font-extrabold text-purple-600">{stats.total}</p>
                    </div>
                    <div className="bg-gradient-to-br from-yellow-50 to-orange-50 rounded-xl p-4 border border-yellow-100">
                        <p className="text-sm text-gray-600 mb-2">คะแนนเฉลี่ย</p>
                        <div className="flex items-center gap-2">
                            <p className="text-4xl font-extrabold text-yellow-600">{stats.average}</p>
                            <Star className="w-6 h-6 text-yellow-500 fill-yellow-500" />
                        </div>
                    </div>
                    <div className="bg-white rounded-xl p-4 border border-gray-200">
                        <p className="text-sm text-gray-600 mb-2">⭐⭐⭐⭐⭐</p>
                        <p className="text-2xl font-bold text-gray-900">{stats.fiveStar}</p>
                    </div>
                    <div className="bg-white rounded-xl p-4 border border-gray-200">
                        <p className="text-sm text-gray-600 mb-2">⭐⭐⭐⭐</p>
                        <p className="text-2xl font-bold text-gray-900">{stats.fourStar}</p>
                    </div>
                    <div className="bg-white rounded-xl p-4 border border-gray-200">
                        <p className="text-sm text-gray-600 mb-2">⭐⭐⭐</p>
                        <p className="text-2xl font-bold text-gray-900">{stats.threeStar}</p>
                    </div>
                    <div className="bg-white rounded-xl p-4 border border-gray-200">
                        <p className="text-sm text-gray-600 mb-2">⭐⭐ / ⭐</p>
                        <p className="text-2xl font-bold text-gray-900">{stats.twoStar + stats.oneStar}</p>
                    </div>
                </div>

                {/* Search and Filter */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 mb-6">
                    <div className="flex flex-col sm:flex-row gap-3">
                        <div className="flex-1 flex items-center gap-2 bg-gray-50 px-4 py-2 rounded-lg border border-gray-200">
                            <Search className="w-4 h-4 text-gray-400" />
                            <input
                                type="text"
                                placeholder="ค้นหาชื่อผู้ใช้, หมอดู, ความคิดเห็น..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="bg-transparent border-none outline-none text-sm flex-1 text-gray-700"
                            />
                        </div>
                        <div className="flex gap-2">
                            {['all', '5', '4', '3', '2', '1'].map(rating => (
                                <button
                                    key={rating}
                                    onClick={() => setFilterRating(rating)}
                                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${filterRating === rating
                                        ? 'bg-purple-600 text-white'
                                        : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
                                        }`}
                                >
                                    {rating === 'all' ? 'ทั้งหมด' : `${rating} ⭐`}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Reviews List */}
                {loading ? (
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-12 flex flex-col items-center justify-center">
                        <Loader2 className="w-8 h-8 text-purple-600 animate-spin mb-4" />
                        <p className="text-gray-600">กำลังโหลดข้อมูล...</p>
                    </div>
                ) : filteredReviews.length === 0 ? (
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-12 text-center">
                        <Star className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                        <p className="text-gray-500 text-lg">ไม่พบรีวิว</p>
                    </div>
                ) : (
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-gray-50 border-b border-gray-200">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">ผู้รีวิว</th>
                                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">หมอดู</th>
                                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">คะแนน</th>
                                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">ความคิดเห็น</th>
                                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">วันที่</th>
                                        <th className="px-6 py-3 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider">จัดการ</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200">
                                    {filteredReviews.map((review) => (
                                        <tr key={review._id} className="hover:bg-gray-50 transition-colors">
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-full flex items-center justify-center text-white font-semibold">
                                                        {review.user?.name?.charAt(0) || 'U'}
                                                    </div>
                                                    <div>
                                                        <p className="font-semibold text-gray-900">{review.user?.name || 'ไม่ระบุชื่อ'}</p>
                                                        <p className="text-xs text-gray-500">{review.user?.email}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <p className="font-semibold text-gray-900">{review.advisor?.displayName || 'ไม่ระบุ'}</p>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center gap-1">
                                                    {[...Array(5)].map((_, i) => (
                                                        <Star
                                                            key={i}
                                                            className={`w-4 h-4 ${i < review.rating
                                                                ? 'text-yellow-500 fill-yellow-500'
                                                                : 'text-gray-300'
                                                                }`}
                                                        />
                                                    ))}
                                                    <span className="ml-2 text-sm font-semibold text-gray-700">{review.rating}/5</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <p className="text-sm text-gray-700 max-w-md line-clamp-2">{review.comment}</p>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <p className="text-sm text-gray-600">
                                                    {format(new Date(review.createdAt), 'PPP', { locale: th })}
                                                </p>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-center">
                                                <button
                                                    onClick={() => handleDelete(review._id)}
                                                    className="px-3 py-1.5 text-sm text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors flex items-center gap-1 mx-auto"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                    ลบ
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>
        </AdminLayout>
    );
};
