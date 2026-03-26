<?php
if($_POST){
$name = $_POST['name'];
$email = $_POST['email'];
$product = $_POST['product'];
$message = $_POST['message'];

$to = "orgolankakalhara@gmail.com";   
$subject = "New Order from Website";

$body = "Name: $name\nEmail: $email\nProduct: $product\nMessage: $message";

$headers = "From: Orgo Lanka Website <$email>";

mail($to,$subject,$body,$headers);
echo "Thank you! We will contact you soon.";
}
?>
