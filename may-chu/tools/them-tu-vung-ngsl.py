# CŨ, KHÔNG CHẠY LẠI: từ 2026-12-10 mỗi bài có 25 từ cốt lõi sửa thẳng trong tệp .md; chạy công cụ này sẽ ghi đè bài 1-12 về 12 từ.
# Thêm mục "## Từ vựng cốt lõi" vào 12 bài nháp noi-dung-nhap/tieng-anh-nguoi-lon/*.md (chạy 1 lần; chạy lại sẽ thay mục cũ).
# Danh sách từ chọn theo chủ đề từng bài; nghĩa + câu ví dụ do cô soạn. Thứ hạng phổ biến tra từ NGSL 1.2
# (Browne, Culligan & Phillips, CC BY-SA 4.0) ở bước dựng bai.json (xay-tieng-anh-nguoi-lon.py).
# Chạy (trong may-chu):  python -I tools/them-tu-vung-ngsl.py
import pathlib, re, sys

NGUON = pathlib.Path(__file__).resolve().parents[2] / "noi-dung-nhap" / "tieng-anh-nguoi-lon"

TU = {
1: """name | tên | My name is Lan.
meet | gặp | Nice to meet you.
from | từ, đến từ | I am from Hanoi.
work | làm việc | I work at a bank.
live | sống | I live in Da Nang.
company | công ty | Our company is small.
job | công việc | I like my job.
friend | bạn | This is my friend, Nam.
family | gia đình | I have a big family.
call | gọi | Please call me Lan.
nice | dễ chịu, tốt | It is nice to see you again.
new | mới | I am new here.""",
2: """price | giá | What is the price?
cost | có giá, tốn | It costs fifty thousand dong.
pay | trả tiền | Can I pay by card?
money | tiền | I don't have much money.
hour | giờ đồng hồ | The meeting is one hour.
minute | phút | Wait a minute, please.
week | tuần | I work five days a week.
month | tháng | My birthday is next month.
date | ngày tháng | What is the date today?
half | một nửa, rưỡi | It's half past seven.
today | hôm nay | Today is Monday.
tomorrow | ngày mai | See you tomorrow.""",
3: """sound | âm, âm thanh | This sound is hard for me.
word | từ | Say the word again.
end | phần cuối | Don't forget the end of the word.
clear | rõ ràng | Please speak clearly.
listen | nghe | Listen and repeat.
repeat | lặp lại | Can you repeat that?
slow | chậm | Speak slowly, please.
practice | luyện tập | I practice every day.
voice | giọng nói | She has a nice voice.
speak | nói | Do you speak English?
mouth | miệng | Open your mouth a little.
mistake | lỗi | It's okay to make mistakes.""",
4: """always | luôn luôn | I always drink tea in the morning.
usually | thường | I usually get up at six.
sometimes | đôi khi | I sometimes work on Saturday.
never | không bao giờ | She never drinks coffee.
often | hay, thường xuyên | We often eat out on Friday.
every | mỗi, mọi | I check emails every morning.
morning | buổi sáng | I go to work in the morning.
evening | buổi tối | We watch TV in the evening.
start | bắt đầu | Work starts at eight.
finish | xong, kết thúc | I finish work at five.
check | kiểm tra | I check orders first.
office | văn phòng | My office is on the third floor.""",
5: """buy | mua | I want to buy ten boxes.
sell | bán | We sell office supplies.
order | đơn hàng, đặt hàng | I'd like to place an order.
customer | khách hàng | Our customers are very happy.
product | sản phẩm | This product is very popular.
quality | chất lượng | The quality is very good.
discount | giảm giá | Can you give me a discount?
deliver | giao hàng | We deliver in two days.
offer | đề nghị, chào giá | This is our best offer.
total | tổng cộng | The total is two million dong.
cheap | rẻ | This one is cheap.
expensive | đắt | That is too expensive.""",
6: """phone | điện thoại | Can I have your phone number?
message | tin nhắn, lời nhắn | Can I leave a message?
available | rảnh, có mặt | Are you available on Monday?
busy | bận | Sorry, I'm busy now.
meeting | cuộc họp | Let's have a meeting on Friday.
free | rảnh | Are you free tomorrow afternoon?
back | lại (gọi lại) | I will call you back.
moment | một lát | Just a moment, please.
number | số | My number is 0903 123 456.
arrange | sắp xếp | Let's arrange a time to meet.
confirm | xác nhận | I'm calling to confirm our meeting.
speak | nói chuyện | May I speak to Mr. Nam?""",
7: """email | thư điện tử | I will send you an email.
send | gửi | Please send me the price list.
attach | đính kèm | I attach the file.
receive | nhận | Did you receive my email?
reply | trả lời | Thank you for your quick reply.
information | thông tin | Here is the information you need.
question | câu hỏi | Please let me know if you have any questions.
soon | sớm | I hope to hear from you soon.
regard | lời chúc (Best regards) | Best regards, Lan.
request | yêu cầu | We received your request.
please | làm ơn, vui lòng | Please check the file.
thank | cảm ơn | Thank you for your time.""",
8: """invite | mời | I'd like to invite you to dinner.
restaurant | nhà hàng | This restaurant is very famous.
food | đồ ăn | Vietnamese food is very good.
dish | món ăn | Try this dish, it's pho.
drink | đồ uống, uống | What would you like to drink?
menu | thực đơn | Here is the menu.
hungry | đói | Are you hungry?
delicious | ngon | This is delicious!
enjoy | thưởng thức | Enjoy your meal!
share | chia sẻ, ăn chung | Let's share these dishes.
bill | hóa đơn | Can we have the bill, please?
favourite | yêu thích nhất | What is your favourite food?""",
9: """yesterday | hôm qua | Yesterday I visited a customer.
last | trước (last week) | Last week I went to Hue.
ago | cách đây | I started my shop two years ago.
happen | xảy ra | What happened?
visit | thăm | We visited the factory.
before | trước đó | I worked in a bank before.
after | sau đó | After lunch, we had a meeting.
then | rồi, sau đó | Then we went home.
story | câu chuyện | Let me tell you a story.
remember | nhớ | I remember that day.
during | trong suốt | During the trip, it rained.
finally | cuối cùng | Finally, we signed the contract.""",
10: """plan | kế hoạch | What are your plans for next year?
goal | mục tiêu | My goal is to speak English well.
future | tương lai | In the future, we will open a new shop.
next | tới, sau | Next month I am going to Singapore.
hope | hy vọng | I hope to see you soon.
decide | quyết định | I decided to learn English.
grow | phát triển | Our business will grow.
improve | cải thiện | I want to improve my English.
increase | tăng | We will increase sales by 20 percent.
team | đội, nhóm | Our team is small but strong.
year | năm | This year we are going to hire two people.
will | sẽ | I will call you tomorrow.""",
11: """sorry | xin lỗi | I'm so sorry about that.
problem | vấn đề | What is the problem?
mistake | sai sót | It was our mistake.
wrong | sai | You sent the wrong size.
fix | sửa | We will fix it today.
replace | thay thế, đổi | We will replace it for free.
wait | chờ | Sorry to keep you waiting.
understand | hiểu | I understand how you feel.
help | giúp | How can I help you?
solve | giải quyết | Let me solve this for you.
apologize | xin lỗi (trang trọng) | We apologize for the delay.
refund | hoàn tiền | We can give you a full refund.""",
12: """business | kinh doanh, doanh nghiệp | We are a family business.
service | dịch vụ | We provide fast service.
market | thị trường | We sell to the local market.
customer | khách hàng | We have over 500 customers.
experience | kinh nghiệm | We have ten years of experience.
quality | chất lượng | Quality is our first priority.
staff | nhân viên | We have twenty staff.
provide | cung cấp | We provide windows and doors.
include | bao gồm | The price includes delivery.
partner | đối tác | We are looking for partners.
office | văn phòng | Our office is in District 7.
success | thành công | Your success is our success.""",
}


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    for so, khoi in TU.items():
        p = next(NGUON.glob(f"{so:02d}-*.md"))
        t = p.read_text(encoding="utf-8")
        t = re.sub(r"\n## Từ vựng cốt lõi\n.*?(?=\n## )", "", t, flags=re.S)  # xoá mục cũ nếu có
        dong = "\n".join(f"- {d.strip()}" for d in khoi.strip().splitlines())
        moi = f"\n## Từ vựng cốt lõi\n{dong}\n"
        moc = "\n## Dạng dán vào BAI_HOC"
        assert moc in t, p.name
        t = t.replace(moc, moi + moc, 1)
        p.write_text(t, encoding="utf-8")
        print("Đã thêm", len(khoi.strip().splitlines()), "từ vào", p.name)


if __name__ == "__main__":
    main()
